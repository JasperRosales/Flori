
init:
	@echo "Initializing project..."
	@git pull origin main
	@flutter pub get
	@echo "Project initialized successfully."

push:
	@echo "Pushing changes to repository..."
	@git add .
	@read -p "Enter commit message: " msg;
	@git commit -m "$$ msg"
	@git push origin main
	@echo "Changes pushed successfully."
