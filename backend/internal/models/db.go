package models

import (
	"log"
	"os"

	"github.com/glebarez/sqlite"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func InitDB() {
	var err error
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "ipam.db"
	}

	DB, err = gorm.Open(sqlite.Open(dbPath), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		log.Fatalf("Failed to connect database: %v", err)
	}

	err = AutoMigrate(DB)
	if err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	Seed()
}

func Seed() {
	var count int64
	DB.Model(&User{}).Count(&count)
	if count > 0 {
		log.Println("Database already seeded")
		return
	}

	log.Println("Seeding database...")

	// Create admin
	adminHash, _ := bcrypt.GenerateFromPassword([]byte("123456"), bcrypt.DefaultCost)
	admin := User{
		Username: "admin",
		Password: string(adminHash),
		Role:     "admin",
	}
	DB.Create(&admin)

	// Create a regular user
	userHash, _ := bcrypt.GenerateFromPassword([]byte("user123"), bcrypt.DefaultCost)
	user := User{
		Username: "testuser",
		Password: string(userHash),
		Role:     "user",
	}
	DB.Create(&user)

	// Create IP Group
	ipGroup1 := IPGroup{
		Name: "研发部网络",
	}
	ipGroup2 := IPGroup{
		Name: "市场部网络",
	}
	DB.Create(&ipGroup1)
	DB.Create(&ipGroup2)

	// Create Segment
	seg1 := Segment{CIDR: "192.168.1.0/24"}
	seg2 := Segment{CIDR: "10.0.0.0/16"}
	DB.Create(&seg1)
	DB.Create(&seg2)

	// Assign Segment to IP Group
	DB.Model(&ipGroup1).Association("Segments").Append(&seg1)
	DB.Model(&ipGroup2).Association("Segments").Append(&seg2)

	// Add Some IP Records
	ip1 := IPRecord{
		IPAddress: "192.168.1.10",
		Owner:     "张三",
		Unit:      "研发一部",
		Contact:   "13800138000",
		IPGroupID: ipGroup1.ID,
	}
	ip2 := IPRecord{
		IPAddress: "10.0.0.50",
		Owner:     "李四",
		Unit:      "市场策划",
		Contact:   "13900139000",
		IPGroupID: ipGroup2.ID,
	}
	DB.Create(&ip1)
	DB.Create(&ip2)

	// User Group & Permissions
	userGroup := UserGroup{
		Name: "普通研发组",
	}
	DB.Create(&userGroup)

	// User belong to User Group
	DB.Model(&user).Association("UserGroups").Append(&userGroup)

	// Group Permission
	DB.Create(&UserGroupPermission{
		UserGroupID: userGroup.ID,
		IPGroupID:   ipGroup1.ID,
		AccessLevel: "read",
	})

	// Direct User Permission
	DB.Create(&UserPermission{
		UserID:      user.ID,
		IPGroupID:   ipGroup2.ID,
		AccessLevel: "write",
	})

	log.Println("Seeding completed.")
}
