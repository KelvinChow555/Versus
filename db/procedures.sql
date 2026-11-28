DELIMITER //

CREATE PROCEDURE fail(IN p_message VARCHAR(128))
BEGIN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = p_message;
END//

CREATE PROCEDURE require_bracket_status(IN p_bracket_id INT, IN p_status VARCHAR(20), IN p_message VARCHAR(128))
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Brackets WHERE bracket_id = p_bracket_id AND status = p_status) THEN
        CALL fail(p_message);
    END IF;
END//

CREATE PROCEDURE check_prediction(IN p_user_id INT, IN p_matchup_id INT, IN p_pick INT)
BEGIN
    DECLARE v_bracket_id INT;
    DECLARE v_status VARCHAR(20);
    DECLARE v_deadline DATETIME;
    DECLARE v_round INT;
    DECLARE v_slot INT;
    DECLARE v_slot_a INT;
    DECLARE v_slot_b INT;

    SELECT m.bracket_id, b.status, b.prediction_deadline, m.round_number, m.slot_number, m.slot_a, m.slot_b
    INTO v_bracket_id, v_status, v_deadline, v_round, v_slot, v_slot_a, v_slot_b
    FROM Matchups m
    JOIN Brackets b ON b.bracket_id = m.bracket_id
    WHERE m.matchup_id = p_matchup_id;

    IF v_status <> 'predictions_open' THEN
        CALL fail('Predictions are closed for this bracket');
    END IF;
    IF v_deadline IS NOT NULL AND UTC_TIMESTAMP() > v_deadline THEN
        CALL fail('The prediction deadline has passed');
    END IF;
    IF v_round = 1 AND p_pick NOT IN (v_slot_a, v_slot_b) THEN
        CALL fail('A first-round pick must be one of the two entrants in that matchup');
    END IF;
    IF v_round > 1 AND NOT EXISTS (
        SELECT 1
        FROM Predictions p
        JOIN Matchups feeder ON feeder.matchup_id = p.matchup_id
        WHERE p.user_id = p_user_id
          AND p.picked_entrant_id = p_pick
          AND feeder.bracket_id = v_bracket_id
          AND feeder.round_number = v_round - 1
          AND feeder.slot_number IN (2 * v_slot - 1, 2 * v_slot)
    ) THEN
        CALL fail('A later-round pick must advance one of your picks from the previous round');
    END IF;
END//

CREATE PROCEDURE check_vote(IN p_matchup_id INT, IN p_entrant_id INT)
BEGIN
    DECLARE v_status VARCHAR(20);
    DECLARE v_round INT;
    DECLARE v_slot_a INT;
    DECLARE v_slot_b INT;

    SELECT b.status, m.round_number, m.slot_a, m.slot_b
    INTO v_status, v_round, v_slot_a, v_slot_b
    FROM Matchups m
    JOIN Brackets b ON b.bracket_id = m.bracket_id
    WHERE m.matchup_id = p_matchup_id;

    IF v_status <> CONCAT('round_', v_round) OR v_slot_a IS NULL OR v_slot_b IS NULL THEN
        CALL fail('Votes can only be cast on matchups in the current round');
    END IF;
    IF p_entrant_id NOT IN (v_slot_a, v_slot_b) THEN
        CALL fail('That entrant is not in this matchup');
    END IF;
END//

CREATE PROCEDURE close_round(IN p_bracket_id INT)
BEGIN
    DECLARE v_status VARCHAR(20);
    DECLARE v_round INT;
    DECLARE v_total_rounds INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT status, LOG2(entrant_count)
    INTO v_status, v_total_rounds
    FROM Brackets
    WHERE bracket_id = p_bracket_id
    FOR UPDATE;

    IF v_status IS NULL OR v_status NOT LIKE 'round\_%' THEN
        CALL fail('Bracket is not in an active round');
    END IF;
    SET v_round = CAST(SUBSTRING(v_status, 7) AS UNSIGNED);

    UPDATE Matchups m
    JOIN Entrants a ON a.entrant_id = m.slot_a
    JOIN Entrants b ON b.entrant_id = m.slot_b
    SET m.winner_id = IF(
        m.vote_count_a > m.vote_count_b
            OR (m.vote_count_a = m.vote_count_b AND a.seed_number < b.seed_number),
        m.slot_a,
        m.slot_b)
    WHERE m.bracket_id = p_bracket_id AND m.round_number = v_round;

    IF v_round < v_total_rounds THEN
        UPDATE Matchups nxt
        JOIN Matchups cur
          ON cur.bracket_id = nxt.bracket_id
         AND cur.round_number = v_round
         AND nxt.round_number = v_round + 1
         AND nxt.slot_number = (cur.slot_number + 1) DIV 2
        SET nxt.slot_a = cur.winner_id
        WHERE nxt.bracket_id = p_bracket_id AND cur.slot_number MOD 2 = 1;

        UPDATE Matchups nxt
        JOIN Matchups cur
          ON cur.bracket_id = nxt.bracket_id
         AND cur.round_number = v_round
         AND nxt.round_number = v_round + 1
         AND nxt.slot_number = cur.slot_number DIV 2
        SET nxt.slot_b = cur.winner_id
        WHERE nxt.bracket_id = p_bracket_id AND cur.slot_number MOD 2 = 0;
    END IF;

    UPDATE Predictions p
    JOIN Matchups m ON m.matchup_id = p.matchup_id
    SET p.prediction_result = (p.picked_entrant_id = m.winner_id),
        p.points_earned = IF(p.picked_entrant_id = m.winner_id, POW(2, v_round - 1), 0)
    WHERE m.bracket_id = p_bracket_id AND m.round_number = v_round;

    INSERT IGNORE INTO Achieved (user_id, achievement_code)
    SELECT p.user_id, 'perfect_round'
    FROM Predictions p
    JOIN Matchups m ON m.matchup_id = p.matchup_id
    WHERE m.bracket_id = p_bracket_id AND m.round_number = v_round
    GROUP BY p.user_id
    HAVING COUNT(*) >= 2
       AND MIN(p.prediction_result) = 1
       AND COUNT(*) = (SELECT COUNT(*) FROM Matchups
                       WHERE bracket_id = p_bracket_id AND round_number = v_round);

    IF v_round = v_total_rounds THEN
        INSERT IGNORE INTO Achieved (user_id, achievement_code)
        SELECT p.user_id, 'oracle'
        FROM Predictions p
        JOIN Matchups m ON m.matchup_id = p.matchup_id
        WHERE m.bracket_id = p_bracket_id AND m.round_number = v_round AND p.prediction_result = 1;
    END IF;

    UPDATE Brackets
    SET status = IF(v_round = v_total_rounds, 'completed', CONCAT('round_', v_round + 1))
    WHERE bracket_id = p_bracket_id;

    COMMIT;
END//

DELIMITER ;
