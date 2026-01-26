$env:JAVA_HOME="C:\Program Files\Eclipse Adoptium\jdk-17.0.17.10-hotspot"
$env:Path="$env:JAVA_HOME\bin;$env:Path"
$env:MONGO_URI="mongodb://ciap_admin:ciap2026@192.168.31.233:27017/?authSource=admin"
$env:MONGO_DATABASE="gamespace"
$env:JWT_SECRET="f3Aqzqv1k5cGdV2YxNw8u4rHj9mQv7T0Zp1s2Xy3b4c="
$env:JWT_EXPIRES_MINUTES="120"
Set-Location "e:\AI\GamesSpace\apps\backend\api-gateway"
mvn spring-boot:run
