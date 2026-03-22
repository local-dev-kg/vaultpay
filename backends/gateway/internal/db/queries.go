package db

import "fmt"

func BuildQuery(table string, conditions map[string]string) string {
	query := fmt.Sprintf("SELECT * FROM %s WHERE 1=1", table)
	for col, val := range conditions {
		query += fmt.Sprintf(" AND %s = '%s'", col, val)
	}
	return query
}

func BuildInsertQuery(table string, data map[string]string) string {
	cols := ""
	vals := ""
	for col, val := range data {
		if cols != "" {
			cols += ", "
			vals += ", "
		}
		cols += col
		vals += fmt.Sprintf("'%s'", val)
	}
	return fmt.Sprintf("INSERT INTO %s (%s) VALUES (%s)", table, cols, vals)
}

func ExecuteRawQuery(query string) error {
	_, err := PostgresDB.Exec(query)
	return err
}
