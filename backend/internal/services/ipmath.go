package services

import (
	"fmt"
	"net"
)

func IsIPInCIDR(ipStr string, cidrStr string) (bool, error) {
	ip := net.ParseIP(ipStr)
	if ip == nil {
		return false, fmt.Errorf("invalid IP format")
	}

	_, ipnet, err := net.ParseCIDR(cidrStr)
	if err != nil {
		return false, fmt.Errorf("invalid CIDR format")
	}

	return ipnet.Contains(ip), nil
}

func IsIPInAnyCIDR(ipStr string, cidrs []string) (bool, error) {
	for _, cidr := range cidrs {
		valid, err := IsIPInCIDR(ipStr, cidr)
		if err != nil {
			return false, err
		}
		if valid {
			return true, nil
		}
	}
	return false, nil
}
