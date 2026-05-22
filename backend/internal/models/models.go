package models

import (
	"gorm.io/gorm"
)

type User struct {
	ID          uint             `gorm:"primaryKey" json:"id"`
	Username    string           `gorm:"uniqueIndex;not null" json:"username"`
	Password    string           `gorm:"not null" json:"-"`
	Role        string           `gorm:"not null;default:'user'" json:"role"` // admin, user
	UserGroups  []UserGroup      `gorm:"many2many:user_user_groups;" json:"userGroups"`
	Permissions []UserPermission `gorm:"foreignKey:UserID" json:"permissions"`
}

type UserGroup struct {
	ID          uint                  `gorm:"primaryKey" json:"id"`
	Name        string                `gorm:"uniqueIndex;not null" json:"name"`
	Permissions []UserGroupPermission `gorm:"foreignKey:UserGroupID" json:"permissions"`
}

type IPGroup struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	Name        string    `gorm:"uniqueIndex;not null" json:"name"`
	Segments    []Segment `gorm:"many2many:group_segments;" json:"segments"`
}

type Segment struct {
	ID   uint   `gorm:"primaryKey" json:"id"`
	CIDR string `gorm:"uniqueIndex;not null" json:"cidr"` // e.g. 192.168.1.0/24
}

type IPRecord struct {
	ID        uint    `gorm:"primaryKey" json:"id"`
	IPAddress string  `gorm:"uniqueIndex;not null" json:"ipAddress"`
	Owner     string  `json:"owner"`
	Unit      string  `json:"unit"`
	Contact   string  `json:"contact"`
	IPGroupID uint    `gorm:"not null" json:"ipGroupId"`
	IPGroup   IPGroup `gorm:"foreignKey:IPGroupID" json:"ipGroup"`
}

type UserPermission struct {
	ID          uint    `gorm:"primaryKey" json:"id"`
	UserID      uint    `gorm:"not null" json:"userId"`
	IPGroupID   uint    `gorm:"not null" json:"ipGroupId"`
	IPGroup     IPGroup `gorm:"foreignKey:IPGroupID" json:"ipGroup"`
	AccessLevel string  `gorm:"not null;default:'read'" json:"accessLevel"` // read, write
}

type UserGroupPermission struct {
	ID          uint    `gorm:"primaryKey" json:"id"`
	UserGroupID uint    `gorm:"not null" json:"userGroupId"`
	IPGroupID   uint    `gorm:"not null" json:"ipGroupId"`
	IPGroup     IPGroup `gorm:"foreignKey:IPGroupID" json:"ipGroup"`
	AccessLevel string  `gorm:"not null;default:'read'" json:"accessLevel"` // read, write
}

func AutoMigrate(db *gorm.DB) error {
	return db.AutoMigrate(
		&User{},
		&UserGroup{},
		&IPGroup{},
		&Segment{},
		&IPRecord{},
		&UserPermission{},
		&UserGroupPermission{},
	)
}
