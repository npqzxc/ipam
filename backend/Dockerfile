# Build phase
FROM golang:1.24-alpine AS builder

WORKDIR /app

# Enable go modules
ENV GO111MODULE=on \
    GOPROXY=https://goproxy.cn,direct \
    CGO_ENABLED=0 \
    GOOS=linux \
    GOARCH=amd64

COPY go.mod go.sum ./
RUN go mod download

COPY . .

# Build the main application
RUN go build -o main ./cmd/api/main.go

# Production phase
FROM alpine:latest

# Use Tsinghua mirror for faster apk caching and timezone setup
RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.tuna.tsinghua.edu.cn/g' /etc/apk/repositories && \
    apk update && apk add --no-cache tzdata ca-certificates && \
    cp /usr/share/zoneinfo/Asia/Shanghai /etc/localtime && \
    echo "Asia/Shanghai" > /etc/timezone && \
    apk del tzdata

WORKDIR /app

# Copy the pre-built binary
COPY --from=builder /app/main .

# Expose port
EXPOSE 8000

ENV DB_PATH=/app/data/ipam.db

# Command to run
CMD ["./main"]
