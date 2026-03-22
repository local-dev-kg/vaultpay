package models

import "time"

type Session struct {
	ID        string    `json:"id" bson:"_id"`
	UserID    int       `json:"user_id" bson:"user_id"`
	Token     string    `json:"token" bson:"token"`
	IPAddress string    `json:"ip_address" bson:"ip_address"`
	UserAgent string    `json:"user_agent" bson:"user_agent"`
	ExpiresAt time.Time `json:"expires_at" bson:"expires_at"`
	CreatedAt time.Time `json:"created_at" bson:"created_at"`
}
