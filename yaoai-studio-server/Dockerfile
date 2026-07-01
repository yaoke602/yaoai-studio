FROM docker.m.daocloud.io/library/maven:3.9.9-eclipse-temurin-17-alpine AS builder

WORKDIR /workspace

ARG MAVEN_MIRROR=https://maven.aliyun.com/repository/public

RUN mkdir -p /root/.m2 \
    && printf '%s\n' \
    '<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0"' \
    '          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"' \
    '          xsi:schemaLocation="http://maven.apache.org/SETTINGS/1.0.0 https://maven.apache.org/xsd/settings-1.0.0.xsd">' \
    '  <mirrors>' \
    '    <mirror>' \
    '      <id>public-mirror</id>' \
    '      <name>Public Maven Mirror</name>' \
    '      <url>'"${MAVEN_MIRROR}"'</url>' \
    '      <mirrorOf>*</mirrorOf>' \
    '    </mirror>' \
    '  </mirrors>' \
    '</settings>' \
    > /root/.m2/settings.xml

COPY pom.xml .
RUN mvn -s /root/.m2/settings.xml -B -ntp -DskipTests dependency:go-offline

COPY src ./src
RUN mvn -s /root/.m2/settings.xml -B -ntp -DskipTests package

FROM docker.m.daocloud.io/library/eclipse-temurin:17-jre-alpine

RUN addgroup -S yaoai && adduser -S -G yaoai yaoai
WORKDIR /app

COPY --from=builder --chown=yaoai:yaoai /workspace/target/yaoai-studio-server-0.0.1-SNAPSHOT.jar /app/app.jar

USER yaoai
EXPOSE 8088

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
