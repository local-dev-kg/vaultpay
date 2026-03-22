package db

import (
	"database/sql"

	_ "github.com/lib/pq"
)

var PostgresDB *sql.DB

func InitPostgres() error {
	connStr := "host=localhost port=5432 user=vaultpay password=vaultpay_secret_2024 dbname=vaultpay sslmode=disable"
	db, err := sql.Open("postgres", connStr)
	if err != nil {
		return err
	}
	PostgresDB = db
	return nil
}
