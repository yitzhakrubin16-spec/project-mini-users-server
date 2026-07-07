import fs from 'fs';
import http from 'http';

function loadFromJson() {
    if (!fs.existsSync("users.json")) {
        console.log("No saved data found");
        return;
    }

    const jsonData = fs.readFileSync("users.json", "utf-8");

    if (jsonData.trim() === "") {
        console.log("No saved data found");
        return;
    }

    const loadedUsers = JSON.parse(jsonData);

    if (!Array.isArray(loadedUsers)) {
        console.log("Load failed: invalid data");
        return;
    }

    return loadedUsers;
}


function saveToJson(data) {
    const jsonData = JSON.stringify(data, null, 4);
    fs.writeFileSync("users.json", jsonData);
}

const PORT = 3000;

const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");

    if (req.method.toLowerCase() === "get") {
    const users = loadFromJson();

    if (!users) {
        res.end("something went wrong");
        return;
    }


    if (url.pathname.startsWith("/users/")) {
        const id = url.pathname.split("/")[2];

        const user = users.find(u => u.id === Number(id));

        if (!user) {
            res.end("User not found");
            return;
        }

        res.end(JSON.stringify(user));
        return;
    }

    if (url.pathname === "/users") {
        const username = url.searchParams.get("username");

        if (username) {
            const user = users.find(u => u.username === username);

            if (!user) {
                res.end("Username not found");
                return;
            }

            res.end(JSON.stringify(user));
            return;
        }

        res.end(JSON.stringify(users));
        return;
    }}
});

server.listen(PORT, () => {
    console.log(`Server is running http://localhost:${PORT}`);
});