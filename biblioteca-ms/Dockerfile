# ===== Etapa 1: compilar el microservicio con Maven =====
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B -DskipTests package

# ===== Etapa 2: ejecutar con una imagen liviana de Java 17 =====
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /build/target/biblioteca-ms-1.1.0.jar app.jar
# El Wallet de Oracle se monta como volumen en /app/wallet (ver docker-compose.yml)
ENV DB_WALLET_PATH=/app/wallet
EXPOSE 8080
ENTRYPOINT ["java", "-Xmx256m", "-jar", "app.jar"]
