.PHONY: help install build dev start clean test docker-build docker-run docker-up docker-down docker-logs docker-clean inspector format lint all

# Default target
.DEFAULT_GOAL := help

# Variables
NODE := node
NPM := npm
DOCKER := docker
DOCKER_COMPOSE := docker-compose
IMAGE_NAME := verifiedx-mcp-server
CONTAINER_NAME := verifiedx-mcp-server

# Colors for output
COLOR_RESET := \033[0m
COLOR_BOLD := \033[1m
COLOR_GREEN := \033[32m
COLOR_YELLOW := \033[33m
COLOR_BLUE := \033[34m

##@ General

help: ## Display this help message
	@echo "$(COLOR_BOLD)VerifiedX MCP Server - Available Commands$(COLOR_RESET)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"; printf ""} /^[a-zA-Z_-]+:.*?##/ { printf "  $(COLOR_GREEN)%-20s$(COLOR_RESET) %s\n", $$1, $$2 } /^##@/ { printf "\n$(COLOR_BOLD)%s$(COLOR_RESET)\n", substr($$0, 5) } ' $(MAKEFILE_LIST)
	@echo ""

##@ Development

install: ## Install Node.js dependencies
	@echo "$(COLOR_BLUE)Installing dependencies...$(COLOR_RESET)"
	$(NPM) install
	@echo "$(COLOR_GREEN)✓ Dependencies installed$(COLOR_RESET)"

build: ## Build TypeScript code
	@echo "$(COLOR_BLUE)Building TypeScript...$(COLOR_RESET)"
	$(NPM) run build
	@chmod +x build/index.js
	@echo "$(COLOR_GREEN)✓ Build complete$(COLOR_RESET)"

dev: ## Run in development mode with auto-reload
	@echo "$(COLOR_BLUE)Starting development server...$(COLOR_RESET)"
	$(NPM) run dev

start: build ## Build and run the server
	@echo "$(COLOR_BLUE)Starting production server...$(COLOR_RESET)"
	$(NPM) start

clean: ## Remove build artifacts and dependencies
	@echo "$(COLOR_YELLOW)Cleaning build artifacts...$(COLOR_RESET)"
	rm -rf build/
	rm -rf node_modules/
	rm -f package-lock.json
	@echo "$(COLOR_GREEN)✓ Clean complete$(COLOR_RESET)"

rebuild: clean install build ## Clean, install, and rebuild

##@ Testing

test: build ## Test server startup
	@echo "$(COLOR_BLUE)Testing server startup...$(COLOR_RESET)"
	@($(NODE) build/index.js 2>&1 & PID=$$!; sleep 2; kill $$PID 2>/dev/null || true)
	@echo "$(COLOR_GREEN)✓ Server test complete$(COLOR_RESET)"

inspector: build ## Run MCP Inspector for interactive testing
	@echo "$(COLOR_BLUE)Starting MCP Inspector...$(COLOR_RESET)"
	@echo "$(COLOR_YELLOW)Opening browser interface for tool testing$(COLOR_RESET)"
	npx @modelcontextprotocol/inspector build/index.js

##@ Docker

docker-build: ## Build Docker image
	@echo "$(COLOR_BLUE)Building Docker image...$(COLOR_RESET)"
	$(DOCKER) build -t $(IMAGE_NAME) .
	@echo "$(COLOR_GREEN)✓ Docker image built: $(IMAGE_NAME)$(COLOR_RESET)"

docker-run: docker-build ## Build and run Docker container (interactive)
	@echo "$(COLOR_BLUE)Running Docker container...$(COLOR_RESET)"
	$(DOCKER) run --rm -i \
		-e VERIFIEDX_NETWORK=$${VERIFIEDX_NETWORK:-mainnet} \
		-e VERIFIEDX_API_TOKEN=$${VERIFIEDX_API_TOKEN:-} \
		--name $(CONTAINER_NAME) \
		$(IMAGE_NAME)

docker-up: ## Start services with docker-compose
	@echo "$(COLOR_BLUE)Starting docker-compose services...$(COLOR_RESET)"
	$(DOCKER_COMPOSE) up -d
	@echo "$(COLOR_GREEN)✓ Services started$(COLOR_RESET)"

docker-down: ## Stop docker-compose services
	@echo "$(COLOR_YELLOW)Stopping docker-compose services...$(COLOR_RESET)"
	$(DOCKER_COMPOSE) down
	@echo "$(COLOR_GREEN)✓ Services stopped$(COLOR_RESET)"

docker-logs: ## View docker-compose logs
	$(DOCKER_COMPOSE) logs -f

docker-clean: ## Remove Docker images and containers
	@echo "$(COLOR_YELLOW)Cleaning Docker artifacts...$(COLOR_RESET)"
	$(DOCKER_COMPOSE) down -v 2>/dev/null || true
	$(DOCKER) rmi $(IMAGE_NAME) 2>/dev/null || true
	@echo "$(COLOR_GREEN)✓ Docker cleanup complete$(COLOR_RESET)"


docker-shell: ## Open shell in Docker container
	@echo "$(COLOR_BLUE)Opening shell in container...$(COLOR_RESET)"
	$(DOCKER) run --rm -it \
		-e VERIFIEDX_NETWORK=$${VERIFIEDX_NETWORK:-mainnet} \
		--entrypoint /bin/sh \
		$(IMAGE_NAME)

##@ Configuration

env: ## Create .env file from example
	@if [ -f .env ]; then \
		echo "$(COLOR_YELLOW).env file already exists$(COLOR_RESET)"; \
	else \
		cp .env.example .env; \
		echo "$(COLOR_GREEN)✓ Created .env file from .env.example$(COLOR_RESET)"; \
		echo "$(COLOR_YELLOW)  Edit .env to configure your settings$(COLOR_RESET)"; \
	fi

config-mainnet: env ## Configure for mainnet
	@echo "$(COLOR_BLUE)Configuring for mainnet...$(COLOR_RESET)"
	@sed -i.bak 's/VERIFIEDX_NETWORK=.*/VERIFIEDX_NETWORK=mainnet/' .env && rm .env.bak
	@echo "$(COLOR_GREEN)✓ Configured for mainnet$(COLOR_RESET)"

config-testnet: env ## Configure for testnet
	@echo "$(COLOR_BLUE)Configuring for testnet...$(COLOR_RESET)"
	@sed -i.bak 's/VERIFIEDX_NETWORK=.*/VERIFIEDX_NETWORK=testnet/' .env && rm .env.bak
	@echo "$(COLOR_GREEN)✓ Configured for testnet$(COLOR_RESET)"

##@ Information

status: ## Show project status
	@echo "$(COLOR_BOLD)Project Status$(COLOR_RESET)"
	@echo "$(COLOR_BLUE)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$(COLOR_RESET)"
	@echo "$(COLOR_GREEN)Node.js:$(COLOR_RESET)        $$(node --version 2>/dev/null || echo 'Not installed')"
	@echo "$(COLOR_GREEN)npm:$(COLOR_RESET)            $$(npm --version 2>/dev/null || echo 'Not installed')"
	@echo "$(COLOR_GREEN)Docker:$(COLOR_RESET)         $$(docker --version 2>/dev/null | cut -d' ' -f3 | tr -d ',' || echo 'Not installed')"
	@echo "$(COLOR_GREEN)Dependencies:$(COLOR_RESET)   $$([ -d node_modules ] && echo 'Installed' || echo 'Not installed')"
	@echo "$(COLOR_GREEN)Build:$(COLOR_RESET)          $$([ -d build ] && echo 'Built' || echo 'Not built')"
	@echo "$(COLOR_GREEN)Network:$(COLOR_RESET)        $$(grep VERIFIEDX_NETWORK .env 2>/dev/null | cut -d'=' -f2 || echo 'Not configured')"
	@echo "$(COLOR_BLUE)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$(COLOR_RESET)"

version: ## Show version information
	@echo "$(COLOR_BOLD)VerifiedX MCP Server v1.0.0$(COLOR_RESET)"
	@echo "Model Context Protocol server for VerifiedX blockchain"

check: ## Check prerequisites
	@echo "$(COLOR_BLUE)Checking prerequisites...$(COLOR_RESET)"
	@command -v node >/dev/null 2>&1 || { echo "$(COLOR_YELLOW)✗ Node.js is not installed$(COLOR_RESET)"; exit 1; }
	@echo "$(COLOR_GREEN)✓ Node.js is installed$(COLOR_RESET)"
	@command -v npm >/dev/null 2>&1 || { echo "$(COLOR_YELLOW)✗ npm is not installed$(COLOR_RESET)"; exit 1; }
	@echo "$(COLOR_GREEN)✓ npm is installed$(COLOR_RESET)"
	@command -v docker >/dev/null 2>&1 && echo "$(COLOR_GREEN)✓ Docker is installed$(COLOR_RESET)" || echo "$(COLOR_YELLOW)⚠ Docker is not installed (optional)$(COLOR_RESET)"
	@echo "$(COLOR_GREEN)✓ All prerequisites met$(COLOR_RESET)"

##@ Deployment

all: clean install build test ## Full build pipeline
	@echo "$(COLOR_GREEN)✓✓✓ Full build complete ✓✓✓$(COLOR_RESET)"

prod: all docker-build ## Prepare for production (build all + Docker)
	@echo "$(COLOR_GREEN)✓✓✓ Production build complete ✓✓✓$(COLOR_RESET)"
	@echo "$(COLOR_BLUE)Ready to deploy with: make docker-run$(COLOR_RESET)"

##@ Quick Start

quick-start: install build ## Quick start (install + build)
	@echo "$(COLOR_GREEN)✓✓✓ Quick start complete ✓✓✓$(COLOR_RESET)"
	@echo ""
	@echo "$(COLOR_BOLD)Next Steps:$(COLOR_RESET)"
	@echo "  1. Test the server:    $(COLOR_BLUE)make inspector$(COLOR_RESET)"
	@echo "  2. Configure env:      $(COLOR_BLUE)make env$(COLOR_RESET)"
	@echo "  3. Run the server:     $(COLOR_BLUE)make start$(COLOR_RESET)"
	@echo "  4. Or use Docker:      $(COLOR_BLUE)make docker-run$(COLOR_RESET)"
	@echo ""
