const http = require("http");

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
      res.writeHead(500);
      return res.end("Application Unhealthy");
  }
  res.end(`Welcome to version: ${process.env.APP_VERSION || "v1"} - New features added!`);
});

server.listen(3000, "0.0.0.0",() => {
  console.log("Application running on port 3000");
});


    // return res.end("OK");