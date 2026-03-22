package models

import "time"

type Document struct {
	ID          string    `json:"id" bson:"_id"`
	UserID      int       `json:"user_id" bson:"user_id"`
	FileName    string    `json:"file_name" bson:"file_name"`
	FilePath    string    `json:"file_path" bson:"file_path"`
	FileType    string    `json:"file_type" bson:"file_type"`
	FileSize    int64     `json:"file_size" bson:"file_size"`
	ContentType string    `json:"content_type" bson:"content_type"`
	UploadedAt  time.Time `json:"uploaded_at" bson:"uploaded_at"`
}
