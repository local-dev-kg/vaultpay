package models

import "time"

type User struct {
	ID         int       `json:"id" bson:"_id"`
	Email      string    `json:"email" bson:"email"`
	Password   string    `json:"password" bson:"password"`
	FullName   string    `json:"full_name" bson:"full_name"`
	Role       string    `json:"role" bson:"role"`
	MFAEnabled bool      `json:"mfa_enabled" bson:"mfa_enabled"`
	MFASecret  string    `json:"mfa_secret" bson:"mfa_secret"`
	ResetToken string    `json:"reset_token" bson:"reset_token"`
	IsAdmin    bool      `json:"is_admin" bson:"is_admin"`
	CreatedAt  time.Time `json:"created_at" bson:"created_at"`
	UpdatedAt  time.Time `json:"updated_at" bson:"updated_at"`
}
