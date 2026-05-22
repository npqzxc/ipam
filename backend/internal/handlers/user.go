package handlers

import (
	"backend/internal/models"
	"net/http"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

func GetUsers(c *gin.Context) {
	var users []models.User
	if err := models.DB.Preload("UserGroups").Preload("Permissions.IPGroup").Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取用户列表失败"})
		return
	}
	c.JSON(http.StatusOK, users)
}

func GetUserGroups(c *gin.Context) {
	var groups []models.UserGroup
	if err := models.DB.Preload("Permissions.IPGroup").Find(&groups).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取用户组失败"})
		return
	}
	c.JSON(http.StatusOK, groups)
}

func CreateUser(c *gin.Context) {
	var req struct {
		Username     string `json:"username" binding:"required"`
		Password     string `json:"password" binding:"required"`
		Role         string `json:"role" binding:"required"`
		UserGroupIds []uint `json:"userGroupIds"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数无效"})
		return
	}

	hash, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)

	user := models.User{
		Username: req.Username,
		Password: string(hash),
		Role:     req.Role,
	}

	if len(req.UserGroupIds) > 0 {
		var groups []models.UserGroup
		models.DB.Where("id IN ?", req.UserGroupIds).Find(&groups)
		user.UserGroups = groups
	}

	if err := models.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建用户失败"})
		return
	}

	c.JSON(http.StatusOK, user)
}

func CreateUserGroup(c *gin.Context) {
	var req struct {
		Name string `json:"name" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数无效"})
		return
	}

	group := models.UserGroup{Name: req.Name}
	if err := models.DB.Create(&group).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建用户组失败"})
		return
	}

	c.JSON(http.StatusOK, group)
}

func AssignUserPermission(c *gin.Context) {
	var req struct {
		UserID      uint   `json:"userId" binding:"required"`
		IPGroupID   uint   `json:"ipGroupId" binding:"required"`
		AccessLevel string `json:"accessLevel" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数无效"})
		return
	}

	perm := models.UserPermission{
		UserID:      req.UserID,
		IPGroupID:   req.IPGroupID,
		AccessLevel: req.AccessLevel,
	}

	if err := models.DB.Create(&perm).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "分配权限失败"})
		return
	}

	c.JSON(http.StatusOK, perm)
}

func AssignUserGroupPermission(c *gin.Context) {
	var req struct {
		UserGroupID uint   `json:"userGroupId" binding:"required"`
		IPGroupID   uint   `json:"ipGroupId" binding:"required"`
		AccessLevel string `json:"accessLevel" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数无效"})
		return
	}

	perm := models.UserGroupPermission{
		UserGroupID: req.UserGroupID,
		IPGroupID:   req.IPGroupID,
		AccessLevel: req.AccessLevel,
	}

	if err := models.DB.Create(&perm).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "分配权限失败"})
		return
	}

	c.JSON(http.StatusOK, perm)
}

func DeleteUser(c *gin.Context) {
	id := c.Param("id")

	var user models.User
	if err := models.DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
		return
	}

	if user.Username == "admin" {
		c.JSON(http.StatusForbidden, gin.H{"error": "系统管理员账号不可删除"})
		return
	}

	if err := models.DB.Select("UserGroups").Delete(&models.User{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除用户失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}

func DeleteUserGroup(c *gin.Context) {
	id := c.Param("id")
	if err := models.DB.Delete(&models.UserGroup{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除用户组失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}
