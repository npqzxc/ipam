package handlers

import (
	"backend/internal/models"
	"backend/internal/services"
	"net"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetIPGroups(c *gin.Context) {
	userId := c.MustGet("user_id").(uint)
	role := c.MustGet("role").(string)

	groupIDs := services.GetUserAccessibleGroupIDs(userId, role, "read")
	if len(groupIDs) == 0 && role != "admin" {
		c.JSON(http.StatusOK, []models.IPGroup{})
		return
	}

	var groups []models.IPGroup
	query := models.DB.Preload("Segments")
	if role != "admin" {
		query = query.Where("id IN ?", groupIDs)
	}

	if err := query.Find(&groups).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取分组失败"})
		return
	}
	c.JSON(http.StatusOK, groups)
}

func GetSegments(c *gin.Context) {
	var segments []models.Segment
	if err := models.DB.Find(&segments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取网段失败"})
		return
	}
	c.JSON(http.StatusOK, segments)
}

func CreateSegment(c *gin.Context) {
	var req struct {
		CIDR string `json:"cidr" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数无效"})
		return
	}

	_, _, err := net.ParseCIDR(req.CIDR)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "CIDR格式无效"})
		return
	}

	segment := models.Segment{CIDR: req.CIDR}
	if err := models.DB.Create(&segment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建网段失败"})
		return
	}
	c.JSON(http.StatusOK, segment)
}

func CreateIPGroup(c *gin.Context) {
	var req struct {
		Name       string `json:"name" binding:"required"`
		SegmentIDs []uint `json:"segmentIds"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数无效"})
		return
	}

	var segments []models.Segment
	if len(req.SegmentIDs) > 0 {
		models.DB.Where("id IN ?", req.SegmentIDs).Find(&segments)
	}

	group := models.IPGroup{
		Name:     req.Name,
		Segments: segments,
	}
	if err := models.DB.Create(&group).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建分组失败"})
		return
	}
	c.JSON(http.StatusOK, group)
}

func GetIPRecords(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)
	role := c.MustGet("role").(string)

	groupIdStr := c.Query("ipGroupId")

	query := models.DB.Preload("IPGroup")

	if groupIdStr != "" {
		groupID, _ := strconv.Atoi(groupIdStr)
		if !services.CheckGroupAccess(userID, role, uint(groupID), "read") {
			c.JSON(http.StatusForbidden, gin.H{"error": "无权访问此分组"})
			return
		}
		query = query.Where("ip_group_id = ?", groupID)
	} else {
		// Only show IPs from groups user can read
		accessibleGroupIDs := services.GetUserAccessibleGroupIDs(userID, role, "read")
		if role != "admin" {
			if len(accessibleGroupIDs) == 0 {
				c.JSON(http.StatusOK, []models.IPRecord{})
				return
			}
			query = query.Where("ip_group_id IN ?", accessibleGroupIDs)
		}
	}

	var records []models.IPRecord
	if err := query.Find(&records).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取IP记录失败"})
		return
	}
	c.JSON(http.StatusOK, records)
}

func CreateIPRecord(c *gin.Context) {
	var req struct {
		IPAddress string `json:"ipAddress" binding:"required"`
		Owner     string `json:"owner"`
		Unit      string `json:"unit"`
		Contact   string `json:"contact"`
		IPGroupID uint   `json:"ipGroupId" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数无效"})
		return
	}

	userID := c.MustGet("user_id").(uint)
	role := c.MustGet("role").(string)

	if !services.CheckGroupAccess(userID, role, req.IPGroupID, "write") {
		c.JSON(http.StatusForbidden, gin.H{"error": "对此分组无写入权限"})
		return
	}

	var ipGroup models.IPGroup
	if err := models.DB.Preload("Segments").First(&ipGroup, req.IPGroupID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的IP分组"})
		return
	}

	var cidrs []string
	for _, s := range ipGroup.Segments {
		cidrs = append(cidrs, s.CIDR)
	}

	valid, _ := services.IsIPInAnyCIDR(req.IPAddress, cidrs)
	if !valid {
		c.JSON(http.StatusBadRequest, gin.H{"error": "IP地址不在该分组分配的任何网段内"})
		return
	}

	record := models.IPRecord{
		IPAddress: req.IPAddress,
		Owner:     req.Owner,
		Unit:      req.Unit,
		Contact:   req.Contact,
		IPGroupID: req.IPGroupID,
	}

	if err := models.DB.Create(&record).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建IP记录失败，可能已存在。"})
		return
	}

	c.JSON(http.StatusOK, record)
}

func DeleteSegment(c *gin.Context) {
	id := c.Param("id")
	if err := models.DB.Delete(&models.Segment{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除网段失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}

func DeleteIPGroup(c *gin.Context) {
	id := c.Param("id")
	if err := models.DB.Select("Segments").Delete(&models.IPGroup{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除分组失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}

func DeleteIPRecord(c *gin.Context) {
	id := c.Param("id")

	userID := c.MustGet("user_id").(uint)
	role := c.MustGet("role").(string)

	var record models.IPRecord
	if err := models.DB.First(&record, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "记录不存在"})
		return
	}

	if !services.CheckGroupAccess(userID, role, record.IPGroupID, "write") {
		c.JSON(http.StatusForbidden, gin.H{"error": "对此分组无操作权限"})
		return
	}

	if err := models.DB.Delete(&models.IPRecord{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除IP记录失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}
