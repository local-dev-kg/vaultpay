package middleware

import "github.com/gin-gonic/gin"

// BuildChain creates a middleware chain of the specified depth.
func BuildChain(depth int) []gin.HandlerFunc {
	return []gin.HandlerFunc{}
}
