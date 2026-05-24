#!/bin/sh
# Run INSIDE the master container:
#   docker cp docker/setup-replication.sh project_master:/setup.sh
#   docker exec project_master sh /setup.sh
#
# STRATEGY:
#   1. Create schema on Master
#   2. Lock Master, read binlog position, dump schema
#   3. Import schema dump DIRECTLY into each Slave (bypassing replication)
#   4. Configure Slaves to start replication FROM current position
#   => Slaves have the schema already, replication only handles new data

ROOT_PASS="root1234"
REPL_USER="replicator"
REPL_PASS="repl1234"


DB_NAME="nexushub_db"

M="mysql  -h127.0.0.1    -P3306 -uroot -p${ROOT_PASS} --protocol=TCP --connect-timeout=5"
S1="mysql -hmysql-slave1 -P3306 -uroot -p${ROOT_PASS} --protocol=TCP --connect-timeout=5"
S2="mysql -hmysql-slave2 -P3306 -uroot -p${ROOT_PASS} --protocol=TCP --connect-timeout=5"

SCHEMA_FILE="/tmp/project_schema.sql"

echo ""
echo "========================================================"
echo "  Project -- MySQL Replication Setup"
echo "========================================================"

# ── 1. Wait for all nodes ─────────────────────────────────────
wait_mysql() {
  HOST=$1; NAME=$2
  printf "  Waiting for %s" "$NAME"
  i=0
  while [ $i -lt 30 ]; do
    mysql -h"$HOST" -P3306 -uroot -p"$ROOT_PASS" --protocol=TCP \
      --connect-timeout=3 -e "SELECT 1" > /dev/null 2>&1 \
      && echo " OK" && return 0
    printf "."; sleep 3; i=$((i+1))
  done
  echo " TIMEOUT"; exit 1
}

echo ""
echo "[ 1/5 ] Checking node availability..."
wait_mysql "127.0.0.1"    "Master"
wait_mysql "mysql-slave1" "Slave1"
wait_mysql "mysql-slave2" "Slave2"
sleep 2

# ── 2. Create schema on Master ────────────────────────────────
echo ""
echo "[ 2/5 ] Creating schema on Master..."

$M -e "DROP DATABASE IF EXISTS ${DB_NAME};"
$M -e "CREATE DATABASE ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# TODO: Replace the SQL below with your actual table definitions
$M ${DB_NAME} << 'SQL'
CREATE TABLE IF NOT EXISTS users (
	ID			INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
	USERNAME	VARCHAR(40) NOT NULL UNIQUE,
    NAME		VARCHAR(40) NOT NULL DEFAULT '',
	SURNAME		VARCHAR(40) NOT NULL DEFAULT '',
    EMAIL		VARCHAR(120) NOT NULL UNIQUE,
    PASSWORDHASH	VARCHAR(255) NOT NULL,
	PICTURE		LONGBLOB,
    ROLE 		ENUM('USER','ADMIN') DEFAULT 'USER',
    CREATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UPDATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX       IDX_USERNAME (USERNAME),
    INDEX       IDX_EMAIL (EMAIL) 
);

CREATE TABLE IF NOT EXISTS teams (
	  ID 			    INT	UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    NAME		    VARCHAR(80) NOT NULL UNIQUE,
    DESCRIPTION VARCHAR(240),
    IMAGE       LONGBLOB,
    CREATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UPDATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX       IDX_NAME (NAME)
);

CREATE TABLE IF NOT EXISTS team_members (
	TEAM_ID		INT UNSIGNED NOT NULL,
    USER_ID		INT UNSIGNED NOT NULL,
    ROLE		ENUM('MEMBER','OWNER') DEFAULT 'MEMBER',
    USERNAME   VARCHAR(40) NOT NULL,
    EMAIL      VARCHAR(120) NOT NULL,
    JOINED_AT 	DATETIME DEFAULT CURRENT_TIMESTAMP,
    UPDATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_team_user UNIQUE (TEAM_ID, USER_ID),
    FOREIGN KEY (USER_ID) REFERENCES users(ID) ON DELETE CASCADE,
    FOREIGN KEY (USERNAME) REFERENCES users(USERNAME) ON DELETE CASCADE,
    FOREIGN KEY (TEAM_ID) REFERENCES teams(ID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS projects (
    ID 			INT	UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    TEAM_ID     INT UNSIGNED NOT NULL,
    NAME        VARCHAR(120) NOT NULL,
    DESCRIPTION TEXT NOT NULL,
    DEADLINE    DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    STATUS      ENUM('PLANNING','ACTIVE','ON_HOLD', 'COMPLETED') DEFAULT 'PLANNING' NOT NULL,
    PRIORITY    ENUM('LOW','MEDIUM','HIGH','CRITICAL') DEFAULT 'MEDIUM' NOT NULL,
    CREATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UPDATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY(TEAM_ID) REFERENCES teams(ID) ON DELETE CASCADE,
    INDEX       IDX_STATUS (STATUS),
    INDEX       IDX_PRIORITY (PRIORITY)
);

CREATE TABLE IF NOT EXISTS project_watchers (
    PROJECT_ID  INT UNSIGNED NOT NULL,
    USER_ID     INT UNSIGNED NOT NULL,
    USERNAME    VARCHAR(40) NOT NULL,
    WATCHING_SINCE DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (PROJECT_ID, USER_ID),
    FOREIGN KEY (USER_ID) REFERENCES users(ID) ON DELETE CASCADE,
    FOREIGN KEY (USERNAME) REFERENCES users(USERNAME) ON DELETE CASCADE,
    FOREIGN KEY (PROJECT_ID) REFERENCES projects(ID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tasks (
    ID          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    CREATOR_ID  INT UNSIGNED NOT NULL,
    PROJECT_ID   INT UNSIGNED NOT NULL,
    TITLE       VARCHAR(200) NOT NULL,
    DESCRIPTION TEXT NOT NULL,
    PRIORITY    ENUM('LOW','MEDIUM','HIGH','CRITICAL') DEFAULT 'MEDIUM' NOT NULL,
    DEADLINE    DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    STATUS      ENUM('TODO','INPROGRESS','DONE') DEFAULT 'TODO' NOT NULL,
    ESTIMATED_HOURS DECIMAL(4, 1),
    CREATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UPDATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY(PROJECT_ID) REFERENCES projects(ID) ON DELETE CASCADE,
    INDEX       IDX_STATUS (STATUS),
    INDEX       IDX_PRIORITY (PRIORITY)
);

CREATE TABLE IF NOT EXISTS task_assignees (
    TASK_ID     INT UNSIGNED NOT NULL,
    USER_ID     INT UNSIGNED NOT NULL,
    ASSIGNED_AT DATETIME DEFAULT CURRENT_TIMESTAMP,
    ASSIGNED_BY INT UNSIGNED,
    PRIMARY KEY (TASK_ID, USER_ID),
    FOREIGN KEY (USER_ID) REFERENCES users(ID) ON DELETE CASCADE,
    FOREIGN KEY (TASK_ID) REFERENCES tasks(ID) ON DELETE CASCADE,
    FOREIGN KEY (ASSIGNED_BY) REFERENCES users(ID) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS task_comments (
    ID          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    TASK_ID     INT UNSIGNED NOT NULL,
    USER_ID     INT UNSIGNED NOT NULL,
    CONTENT     TEXT NOT NULL,
    CREATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UPDATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY(TASK_ID) REFERENCES tasks(ID) ON DELETE CASCADE,
    FOREIGN KEY(USER_ID) REFERENCES users(ID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tags (
    ID          INT UNSIGNED  AUTO_INCREMENT PRIMARY KEY,
    NAME        VARCHAR(40) NOT NULL UNIQUE,
    CREATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS project_tags (
    PROJECT_ID  INT UNSIGNED NOT NULL,
    TAG_ID      INT UNSIGNED NOT NULL,
    NAME        VARCHAR(40) NOT NULL,
    PRIMARY KEY(PROJECT_ID, TAG_ID),
    FOREIGN KEY(PROJECT_ID) REFERENCES projects(ID) ON DELETE CASCADE,
    FOREIGN KEY(TAG_ID) REFERENCES tags(ID) ON DELETE CASCADE,
    FOREIGN KEY(NAME) REFERENCES tags(NAME) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audits (
    ID          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    USER_ID     INT UNSIGNED NULL,
    ACTION      VARCHAR(80) NOT NULL,
    ENTITY      VARCHAR(40),
    ENTITY_ID   INT UNSIGNED,
    META        TEXT,
    IP_ADDRESS  VARCHAR(45),
    CREATED_AT  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (USER_ID) REFERENCES users(ID) ON DELETE SET NULL,
    INDEX IDX_USER (USER_ID),
    INDEX IDX_CREATED (CREATED_AT)
);
SQL

MASTER_TABLES=$($M -s --skip-column-names \
  -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}';" 2>/dev/null)
echo "  Master tables: ${MASTER_TABLES}"
if [ "${MASTER_TABLES:-0}" -lt "2" ]; then
  echo "  ERROR: Schema creation failed on Master"
  exit 1
fi

# ── 3. Lock Master, get binlog position, dump schema ─────────
echo ""
echo "[ 3/5 ] Locking Master, reading binlog position, dumping schema..."

$M -e "FLUSH TABLES WITH READ LOCK;" > /dev/null 2>&1

STATUS=$($M --skip-column-names -e "SHOW MASTER STATUS;" 2>/dev/null)
BINLOG_FILE=$(echo "$STATUS" | awk '{print $1}')
BINLOG_POS=$(echo  "$STATUS" | awk '{print $2}')

if [ -z "$BINLOG_FILE" ] || [ -z "$BINLOG_POS" ]; then
  echo "  ERROR: Could not read SHOW MASTER STATUS"
  exit 1
fi
echo "  File     : $BINLOG_FILE"
echo "  Position : $BINLOG_POS"

mysqldump -h127.0.0.1 -P3306 -uroot -p"${ROOT_PASS}" --protocol=TCP \
  --no-data --skip-lock-tables --no-tablespaces \
  ${DB_NAME} > "$SCHEMA_FILE" 2>/dev/null

$M -e "UNLOCK TABLES;" > /dev/null 2>&1

DUMP_LINES=$(wc -l < "$SCHEMA_FILE")
echo "  Schema dump: ${DUMP_LINES} lines"

# ── 4. Import schema into Slaves, then configure replication ──
echo ""
echo "[ 4/5 ] Importing schema into Slave1..."
$S1 -e "DROP DATABASE IF EXISTS ${DB_NAME}; CREATE DATABASE ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
$S1 ${DB_NAME} < "$SCHEMA_FILE"

S1_TABLES=$(mysql -hmysql-slave1 -P3306 -uroot -p"$ROOT_PASS" --protocol=TCP \
  -s --skip-column-names --connect-timeout=5 \
  -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}';" 2>/dev/null)
echo "  Slave1 tables after import: ${S1_TABLES:-0}"

printf "STOP REPLICA;\nRESET REPLICA ALL;\nCHANGE REPLICATION SOURCE TO SOURCE_HOST='mysql-master', SOURCE_PORT=3306, SOURCE_USER='%s', SOURCE_PASSWORD='%s', SOURCE_LOG_FILE='%s', SOURCE_LOG_POS=%s, GET_SOURCE_PUBLIC_KEY=1;\nSTART REPLICA;\n" \
  "$REPL_USER" "$REPL_PASS" "$BINLOG_FILE" "$BINLOG_POS" | $S1
echo "  Slave1 replication started"

echo "  Importing schema into Slave2..."
$S2 -e "DROP DATABASE IF EXISTS ${DB_NAME}; CREATE DATABASE ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
$S2 ${DB_NAME} < "$SCHEMA_FILE"

S2_TABLES=$(mysql -hmysql-slave2 -P3306 -uroot -p"$ROOT_PASS" --protocol=TCP \
  -s --skip-column-names --connect-timeout=5 \
  -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}';" 2>/dev/null)
echo "  Slave2 tables after import: ${S2_TABLES:-0}"

printf "STOP REPLICA;\nRESET REPLICA ALL;\nCHANGE REPLICATION SOURCE TO SOURCE_HOST='mysql-master', SOURCE_PORT=3306, SOURCE_USER='%s', SOURCE_PASSWORD='%s', SOURCE_LOG_FILE='%s', SOURCE_LOG_POS=%s, GET_SOURCE_PUBLIC_KEY=1;\nSTART REPLICA;\n" \
  "$REPL_USER" "$REPL_PASS" "$BINLOG_FILE" "$BINLOG_POS" | $S2
echo "  Slave2 replication started"

sleep 3

# ── 5. Verify ─────────────────────────────────────────────────
echo ""
echo "[ 5/5 ] Verifying replication..."
echo ""

check_slave() {
  HOST=$1; NAME=$2
  STATUS=$(mysql -h"$HOST" -P3306 -uroot -p"$ROOT_PASS" \
    --protocol=TCP --connect-timeout=5 \
    -e "SHOW REPLICA STATUS\G" 2>/dev/null)

  IO=$(echo  "$STATUS" | grep "Replica_IO_Running:"  | awk '{print $2}')
  SQL=$(echo "$STATUS" | grep "Replica_SQL_Running:" | awk '{print $2}')
  ERR=$(echo "$STATUS" | grep "Last_Error:" | sed 's/.*Last_Error: //')
  BEHIND=$(echo "$STATUS" | grep "Seconds_Behind_Source:" | awk '{print $2}')

  TABLES=$(mysql -h"$HOST" -P3306 -uroot -p"$ROOT_PASS" --protocol=TCP \
    --connect-timeout=5 -s --skip-column-names \
    -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}';" \
    2>/dev/null)

  echo "  $NAME:"
  echo "    IO_Running     : ${IO:-N/A}"
  echo "    SQL_Running    : ${SQL:-N/A}"
  echo "    Seconds_Behind : ${BEHIND:-N/A}"
  echo "    Tables         : ${TABLES:-0}"

  if [ "$IO" = "Yes" ] && [ "$SQL" = "Yes" ]; then
    echo "    >>> REPLICATION ACTIVE <<<" 
  else
    echo "    >>> CHECK FAILED <<<"
    [ -n "$ERR" ] && [ "$ERR" != "" ] && echo "    Last_Error: $ERR"
  fi
  echo ""
}

check_slave "mysql-slave1" "Slave1"
check_slave "mysql-slave2" "Slave2"

rm -f "$SCHEMA_FILE"

echo "========================================================"
echo "  Done! Start the server: cd server && npm run dev"
echo "========================================================"
