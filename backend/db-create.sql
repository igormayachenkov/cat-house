CREATE TABLE hackers (
    time BIGINT NOT NULL,
    ip   VARCHAR(16) NOT NULL,
    body VARCHAR(255) NOT NULL
);

CREATE TABLE sensors (
    time BIGINT NOT NULL PRIMARY KEY,
    ip         VARCHAR(16) NOT NULL,
    tempA      FLOAT NOT NULL,
    tempTarget FLOAT NOT NULL,
    heating    TINYINT NOT NULL,
    tempB      FLOAT NOT NULL,
    reason    TINYINT NOT NULL
);
CREATE TABLE fhome (
    time BIGINT NOT NULL PRIMARY KEY,
    cold     FLOAT,
    frost    FLOAT,
    engine   TINYINT,
    event    VARCHAR(255)
);
