const http = require("http");

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    return res.end("OK");
  }
  res.end(`Welcome to version: ${process.env.APP_VERSION || "v1"} - New features added!`);
});

server.listen(3000, "0.0.0.0",() => {
  console.log("Application running on port 3000");
});
