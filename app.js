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
        res.statusCode = 404;
        res.end("No users");
        return;
    }


    if (url.pathname.startsWith("/users/")) {
        const id = url.pathname.split("/")[2];

        const user = users.find(u => u.id === Number(id));

        if (!user) {
            res.statusCode = 404;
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
                res.statusCode = 404;
                res.end("Username not found");
                return;
            }

            res.end(JSON.stringify(user));
            return;
        }

        res.end(JSON.stringify(users));
        return;
    }}
    if (req.method.toLowerCase() === "post") {
    if (url.pathname === "/users") {
        let body = "";

        req.on("data", chunk => {
            body += chunk.toString();
        });

        req.on("end", () => {
            try {
                let users = loadFromJson() || [];

                const newUser = JSON.parse(body);

                if (!newUser.username) {
                    res.end("username is required");
                    return;
                }

                const userToAdd = {
                    id: users.length + 1,
                    username: newUser.username
                };

                users.push(userToAdd);
                saveToJson(users);

                res.end(JSON.stringify(userToAdd));
            } catch {
                res.end("invalid json");
            }
        });

        return;
    }
}
});

server.listen(PORT, () => {
    console.log(`Server is running http://localhost:${PORT}`);
});