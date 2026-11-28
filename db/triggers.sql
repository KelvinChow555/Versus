DELIMITER //

CREATE TRIGGER bracketTransitionCheck
BEFORE UPDATE ON Brackets
FOR EACH ROW
BEGIN
    DECLARE v_total_rounds INT;
    DECLARE v_expected VARCHAR(20);

    IF NEW.entrant_count <> OLD.entrant_count THEN
        CALL fail('Entrant count cannot change after a bracket is created');
    END IF;

    IF NEW.status <> OLD.status THEN
        SET v_total_rounds = LOG2(OLD.entrant_count);
        SET v_expected = CASE
            WHEN OLD.status = 'draft' THEN 'predictions_open'
            WHEN OLD.status = 'predictions_open' THEN 'round_1'
            WHEN OLD.status = CONCAT('round_', v_total_rounds) THEN 'completed'
            WHEN OLD.status LIKE 'round\_%' THEN CONCAT('round_', CAST(SUBSTRING(OLD.status, 7) AS UNSIGNED) + 1)
        END;
        IF v_expected IS NULL OR NEW.status <> v_expected THEN
            CALL fail('Illegal bracket status transition');
        END IF;
    END IF;
END//

CREATE TRIGGER bracketDeleteCheck
BEFORE DELETE ON Brackets
FOR EACH ROW
BEGIN
    IF OLD.status <> 'draft' THEN
        CALL fail('Only draft brackets can be deleted');
    END IF;
END//

CREATE TRIGGER awardBracketMaker
AFTER INSERT ON Brackets
FOR EACH ROW
BEGIN
    INSERT IGNORE INTO Achieved (user_id, achievement_code)
    VALUES (NEW.host_user_id, 'bracket_maker');
END//

CREATE TRIGGER entrantInsertCheck
BEFORE INSERT ON Entrants
FOR EACH ROW
BEGIN
    CALL require_bracket_status(NEW.bracket_id, 'draft', 'Entrants can only change while the bracket is a draft');
END//

CREATE TRIGGER entrantUpdateCheck
BEFORE UPDATE ON Entrants
FOR EACH ROW
BEGIN
    CALL require_bracket_status(OLD.bracket_id, 'draft', 'Entrants can only change while the bracket is a draft');
END//

CREATE TRIGGER entrantDeleteCheck
BEFORE DELETE ON Entrants
FOR EACH ROW
BEGIN
    CALL require_bracket_status(OLD.bracket_id, 'draft', 'Entrants can only change while the bracket is a draft');
END//

CREATE TRIGGER predictionInsertCheck
BEFORE INSERT ON Predictions
FOR EACH ROW
BEGIN
    CALL check_prediction(NEW.user_id, NEW.matchup_id, NEW.picked_entrant_id);
END//

CREATE TRIGGER predictionUpdateCheck
BEFORE UPDATE ON Predictions
FOR EACH ROW
BEGIN
    IF NEW.picked_entrant_id <> OLD.picked_entrant_id
       OR NEW.matchup_id <> OLD.matchup_id
       OR NEW.user_id <> OLD.user_id THEN
        CALL check_prediction(NEW.user_id, NEW.matchup_id, NEW.picked_entrant_id);
    END IF;
END//

CREATE TRIGGER predictionDeleteCheck
BEFORE DELETE ON Predictions
FOR EACH ROW
BEGIN
    DECLARE v_bracket_id INT;
    SELECT bracket_id INTO v_bracket_id FROM Matchups WHERE matchup_id = OLD.matchup_id;
    CALL require_bracket_status(v_bracket_id, 'predictions_open', 'Predictions are closed for this bracket');
END//

CREATE TRIGGER awardLockedIn
AFTER INSERT ON Predictions
FOR EACH ROW
BEGIN
    IF (SELECT COUNT(*) FROM Predictions WHERE user_id = NEW.user_id) >= 10 THEN
        INSERT IGNORE INTO Achieved (user_id, achievement_code)
        VALUES (NEW.user_id, 'locked_in');
    END IF;
END//

CREATE TRIGGER voteInsertCheck
BEFORE INSERT ON Votes
FOR EACH ROW
BEGIN
    CALL check_vote(NEW.matchup_id, NEW.entrant_id);
END//

CREATE TRIGGER voteUpdateCheck
BEFORE UPDATE ON Votes
FOR EACH ROW
BEGIN
    IF NEW.matchup_id <> OLD.matchup_id OR NEW.user_id <> OLD.user_id THEN
        CALL fail('A vote cannot move to another matchup or user');
    END IF;
    CALL check_vote(NEW.matchup_id, NEW.entrant_id);
END//

CREATE TRIGGER voteDeleteCheck
BEFORE DELETE ON Votes
FOR EACH ROW
BEGIN
    CALL fail('Votes cannot be deleted');
END//

CREATE TRIGGER countVoteInsert
AFTER INSERT ON Votes
FOR EACH ROW
BEGIN
    UPDATE Matchups
    SET vote_count_a = vote_count_a + (NEW.entrant_id = slot_a),
        vote_count_b = vote_count_b + (NEW.entrant_id = slot_b)
    WHERE matchup_id = NEW.matchup_id;

    INSERT IGNORE INTO Achieved (user_id, achievement_code)
    VALUES (NEW.user_id, 'first_vote');
END//

CREATE TRIGGER countVoteUpdate
AFTER UPDATE ON Votes
FOR EACH ROW
BEGIN
    UPDATE Matchups
    SET vote_count_a = vote_count_a - (OLD.entrant_id = slot_a) + (NEW.entrant_id = slot_a),
        vote_count_b = vote_count_b - (OLD.entrant_id = slot_b) + (NEW.entrant_id = slot_b)
    WHERE matchup_id = NEW.matchup_id;
END//

CREATE TRIGGER awardNetworker
AFTER INSERT ON Follows
FOR EACH ROW
BEGIN
    IF (SELECT COUNT(*) FROM Follows WHERE follower_id = NEW.follower_id) >= 5 THEN
        INSERT IGNORE INTO Achieved (user_id, achievement_code)
        VALUES (NEW.follower_id, 'networker');
    END IF;
END//

DELIMITER ;
