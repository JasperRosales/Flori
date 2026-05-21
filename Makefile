
init:
   @echo "Initializing Project"
   @git pull origin main
   @flutter pub get
   @touch .env
   @echo "Project Initialized Sucessfully"

push:
   @echo "Initializing Project"
   @git add .
   @read -p "Enter your commit message: " msg; \
   @git commit -m "$$msg"
   @git push origin main
   @echo "Pushed Project Sucessfully"

