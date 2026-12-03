FROM node:22-alpine

WORKDIR /app

COPY app/server.js .

EXPOSE 3000

CMD ["node", "server.js"]


aayush@C1FLQ3C3J4-aayush CICD-Project % git tag -d v1

git push origin --delete v1

git tag v1

git push origin v1