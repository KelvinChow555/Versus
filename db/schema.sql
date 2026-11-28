CREATE TABLE Users (
    user_id        INT AUTO_INCREMENT,
    username       VARCHAR(50) NOT NULL UNIQUE,
    email          VARCHAR(255) NOT NULL UNIQUE,
    password       VARCHAR(255) NOT NULL,
    bio            TEXT,
    profile_image  VARCHAR(255),
    is_admin       BOOLEAN NOT NULL DEFAULT FALSE,
    join_date      DATE NOT NULL DEFAULT (CURRENT_DATE),
    PRIMARY KEY (user_id)
);

CREATE TABLE Brackets (
    bracket_id           INT AUTO_INCREMENT,
    host_user_id         INT NOT NULL,
    title                VARCHAR(200) NOT NULL,
    description          TEXT,
    entrant_count        INT NOT NULL,
    status               VARCHAR(20) NOT NULL DEFAULT 'draft',
    prediction_deadline  DATETIME,
    created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (bracket_id),
    FOREIGN KEY (host_user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    CHECK (entrant_count IN (4, 8, 16, 32)),
    CHECK (status IN ('draft', 'predictions_open',
        'round_1', 'round_2', 'round_3', 'round_4', 'round_5', 'completed'))
);

CREATE TABLE Entrants (
    entrant_id   INT AUTO_INCREMENT,
    bracket_id   INT NOT NULL,
    seed_number  INT NOT NULL,
    name         VARCHAR(200) NOT NULL,
    image_url    VARCHAR(500),
    PRIMARY KEY (entrant_id),
    FOREIGN KEY (bracket_id) REFERENCES Brackets(bracket_id) ON DELETE CASCADE,
    UNIQUE (bracket_id, seed_number)
);

CREATE TABLE Matchups (
    matchup_id    INT AUTO_INCREMENT,
    bracket_id    INT NOT NULL,
    round_number  INT NOT NULL,
    slot_number   INT NOT NULL,
    slot_a        INT,
    slot_b        INT,
    winner_id     INT,
    vote_count_a  INT NOT NULL DEFAULT 0,
    vote_count_b  INT NOT NULL DEFAULT 0,
    PRIMARY KEY (matchup_id),
    FOREIGN KEY (bracket_id) REFERENCES Brackets(bracket_id) ON DELETE CASCADE,
    FOREIGN KEY (slot_a) REFERENCES Entrants(entrant_id) ON DELETE CASCADE,
    FOREIGN KEY (slot_b) REFERENCES Entrants(entrant_id) ON DELETE CASCADE,
    FOREIGN KEY (winner_id) REFERENCES Entrants(entrant_id) ON DELETE CASCADE,
    UNIQUE (bracket_id, round_number, slot_number)
);

CREATE TABLE Predictions (
    prediction_id      INT AUTO_INCREMENT,
    user_id            INT NOT NULL,
    matchup_id         INT NOT NULL,
    picked_entrant_id  INT NOT NULL,
    prediction_result  BOOLEAN,
    points_earned      INT NOT NULL DEFAULT 0,
    submitted_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (prediction_id),
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (matchup_id) REFERENCES Matchups(matchup_id) ON DELETE CASCADE,
    FOREIGN KEY (picked_entrant_id) REFERENCES Entrants(entrant_id) ON DELETE CASCADE,
    UNIQUE (user_id, matchup_id)
);

CREATE TABLE Votes (
    vote_id     INT AUTO_INCREMENT,
    user_id     INT NOT NULL,
    matchup_id  INT NOT NULL,
    entrant_id  INT NOT NULL,
    voted_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (vote_id),
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (matchup_id) REFERENCES Matchups(matchup_id) ON DELETE CASCADE,
    FOREIGN KEY (entrant_id) REFERENCES Entrants(entrant_id) ON DELETE CASCADE,
    UNIQUE (user_id, matchup_id)
);

CREATE TABLE Achievements (
    code         VARCHAR(50),
    name         VARCHAR(100) NOT NULL,
    description  TEXT NOT NULL,
    PRIMARY KEY (code)
);

CREATE TABLE Achieved (
    user_id           INT NOT NULL,
    achievement_code  VARCHAR(50) NOT NULL,
    earned_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, achievement_code),
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (achievement_code) REFERENCES Achievements(code)
);

CREATE TABLE Follows (
    follower_id  INT NOT NULL,
    followed_id  INT NOT NULL,
    followed_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (follower_id, followed_id),
    FOREIGN KEY (follower_id) REFERENCES Users(user_id),
    FOREIGN KEY (followed_id) REFERENCES Users(user_id),
    CHECK (follower_id <> followed_id)
);

CREATE TABLE Comments (
    comment_id  INT AUTO_INCREMENT,
    user_id     INT NOT NULL,
    matchup_id  INT NOT NULL,
    body        VARCHAR(1000) NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (comment_id),
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (matchup_id) REFERENCES Matchups(matchup_id) ON DELETE CASCADE,
    INDEX (matchup_id, created_at)
);

CREATE VIEW Leaderboard AS
SELECT
    u.user_id,
    u.username,
    u.profile_image,
    COALESCE(SUM(p.points_earned), 0) AS total_points,
    COUNT(p.prediction_result) AS scored_picks,
    COALESCE(SUM(p.prediction_result), 0) AS correct_picks,
    RANK() OVER w AS rank_position,
    DENSE_RANK() OVER w AS dense_rank_position,
    PERCENT_RANK() OVER w AS percentile
FROM Users u
LEFT JOIN Predictions p ON p.user_id = u.user_id
GROUP BY u.user_id, u.username, u.profile_image
WINDOW w AS (ORDER BY COALESCE(SUM(p.points_earned), 0) DESC);
