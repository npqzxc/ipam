package services

import (
	"backend/internal/models"
)

// CheckGroupAccess returns true if the user has access to the group
func CheckGroupAccess(userID uint, role string, groupID uint, requiredLevel string) bool {
	if role == "admin" {
		return true
	}

	// Direct user permissions
	var userPerms []models.UserPermission
	models.DB.Where("user_id = ? AND ip_group_id = ?", userID, groupID).Find(&userPerms)
	for _, p := range userPerms {
		if hasSufficientAccess(p.AccessLevel, requiredLevel) {
			return true
		}
	}

	// User Group permissions
	var user models.User
	models.DB.Preload("UserGroups.Permissions", "ip_group_id = ?", groupID).First(&user, userID)

	for _, ug := range user.UserGroups {
		for _, p := range ug.Permissions {
			if hasSufficientAccess(p.AccessLevel, requiredLevel) {
				return true
			}
		}
	}

	return false
}

func hasSufficientAccess(actual, required string) bool {
	if actual == "write" {
		return true // write covers read
	}
	return actual == required // read == read
}

func GetUserAccessibleGroupIDs(userID uint, role string, requiredLevel string) []uint {
	if role == "admin" {
		var groups []models.IPGroup
		models.DB.Find(&groups)
		var ids []uint
		for _, g := range groups {
			ids = append(ids, g.ID)
		}
		return ids
	}

	groupMap := make(map[uint]bool)

	var userPerms []models.UserPermission
	models.DB.Where("user_id = ?", userID).Find(&userPerms)
	for _, p := range userPerms {
		if hasSufficientAccess(p.AccessLevel, requiredLevel) {
			groupMap[p.IPGroupID] = true
		}
	}

	var user models.User
	models.DB.Preload("UserGroups.Permissions").First(&user, userID)
	for _, ug := range user.UserGroups {
		for _, p := range ug.Permissions {
			if hasSufficientAccess(p.AccessLevel, requiredLevel) {
				groupMap[p.IPGroupID] = true
			}
		}
	}

	var ids []uint
	for id := range groupMap {
		ids = append(ids, id)
	}
	return ids
}
