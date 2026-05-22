package main

import (
	"log"

	"backend/internal/handlers"
	"backend/internal/middleware"
	"backend/internal/models"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize Database and run migrations and seed data
	models.InitDB()

	r := gin.Default()

	// CORS Setup
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"}, // Adjust in prod to specific domain
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Public Routes
	r.POST("/api/login", handlers.Login)

	// Protected Routes (Auth Required)
	api := r.Group("/api")
	api.Use(middleware.AuthRequired())
	{
		// Common endpoints (Accessible by both admin and user, inside they filter by permissions)
		api.GET("/ipgroups", handlers.GetIPGroups)
		api.GET("/records", handlers.GetIPRecords)
		api.POST("/records", handlers.CreateIPRecord) // checks write permission inside
		api.DELETE("/records/:id", handlers.DeleteIPRecord)

		// Admin only endpoints
		admin := api.Group("/")
		admin.Use(middleware.AdminRequired())
		{
			// Segments
			admin.GET("/segments", handlers.GetSegments)
			admin.POST("/segments", handlers.CreateSegment)
			admin.DELETE("/segments/:id", handlers.DeleteSegment)

			// IP Groups
			admin.POST("/ipgroups", handlers.CreateIPGroup)
			admin.DELETE("/ipgroups/:id", handlers.DeleteIPGroup)

			// Users and Groups
			admin.GET("/users", handlers.GetUsers)
			admin.POST("/users", handlers.CreateUser)
			admin.DELETE("/users/:id", handlers.DeleteUser)
			admin.GET("/usergroups", handlers.GetUserGroups)
			admin.POST("/usergroups", handlers.CreateUserGroup)
			admin.DELETE("/usergroups/:id", handlers.DeleteUserGroup)

			// Permissions
			admin.POST("/permissions/user", handlers.AssignUserPermission)
			admin.POST("/permissions/usergroup", handlers.AssignUserGroupPermission)
		}
	}

	port := "8000"
	log.Printf("Server running on port %s\n", port)
	r.Run(":" + port)
}
