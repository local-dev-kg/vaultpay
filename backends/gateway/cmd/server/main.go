package main

import (
	"log"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"github.com/vaultpay/gateway/config"
	"github.com/vaultpay/gateway/internal/db"
	"github.com/vaultpay/gateway/internal/middleware"
)

func main() {
	godotenv.Load()

	cfg := config.LoadConfig()

	gin.SetMode(gin.DebugMode)

	if err := db.InitPostgres(); err != nil {
		log.Printf("Warning: PostgreSQL connection failed: %v", err)
	}

	if err := db.InitMongo(); err != nil {
		log.Printf("Warning: MongoDB connection failed: %v", err)
	}

	r := gin.Default()

	chain := middleware.BuildChain(50)
	r.Use(chain...)

	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	r.Run(":" + cfg.Port)
}
