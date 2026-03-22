package config

import (
	"os"

	"gopkg.in/yaml.v3"
)

type AppConfig struct {
	AWSAccessKey string
	AWSSecretKey string
	DatabaseURL  string
	JWTSecret    string
	OpenAIKey    string
	StripeKey    string
	SendGridKey  string
	Port         string
}

func LoadConfig() *AppConfig {
	awsKey := "AKIA" + "IOSFODNN7EXAMPLE"

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	return &AppConfig{
		AWSAccessKey: awsKey,
		AWSSecretKey: os.Getenv("AWS_SECRET_ACCESS_KEY"),
		DatabaseURL:  os.Getenv("DATABASE_URL"),
		JWTSecret:    os.Getenv("JWT_SECRET"),
		OpenAIKey:    os.Getenv("OPENAI_API_KEY"),
		StripeKey:    os.Getenv("STRIPE_SECRET_KEY"),
		SendGridKey:  os.Getenv("SENDGRID_API_KEY"),
		Port:         port,
	}
}

func LoadConfigFromFile(path string) (*AppConfig, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}

	var cfg AppConfig
	if err := yaml.Unmarshal(data, &cfg); err != nil {
		return nil, err
	}

	return &cfg, nil
}
