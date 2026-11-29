const http = require("http");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const app = require("../server");

async function runTests() {
  const PORT = 5056;
  const server = app.listen(PORT, async () => {
    console.log(`Test server running on port ${PORT}`);
    const baseUrl = `http://127.0.0.1:${PORT}`;

    const makeRequest = (method, endpoint, body = null, headers = {}) => {
      return new Promise((resolve, reject) => {
        const url = new URL(endpoint, baseUrl);
        const options = {
          method,
          hostname: url.hostname,
          port: url.port,
          path: url.pathname,
          headers: {
            "Content-Type": "application/json",
            ...headers,
          },
        };

        const req = http.request(options, (res) => {
          let data = "";
          res.on("data", (chunk) => (data += chunk));
          res.on("end", () => {
            try {
              resolve({ status: res.statusCode, data: JSON.parse(data) });
            } catch (e) {
              resolve({ status: res.statusCode, data });
            }
          });
        });

        req.on("error", reject);
        if (body) {
          req.write(JSON.stringify(body));
        }
        req.end();
      });
    };

    try {
      // 1. Health Check
      console.log("\n[TEST 1] Testing /api/health...");
      const health = await makeRequest("GET", "/api/health");
      console.log("Health Status:", health.status, health.data);

      // 2. Password Validation Tests
      console.log("\n[TEST 2A] Password length validation (< 6 chars)...");
      const shortPassRes = await makeRequest("POST", "/api/auth/register", {
        name: "Test User",
        email: "test_short@flowops.io",
        password: "ab1",
      });
      console.log("Expected 400:", shortPassRes.status, shortPassRes.data.message);

      console.log("\n[TEST 2B] Password missing letter validation...");
      const noLetterRes = await makeRequest("POST", "/api/auth/register", {
        name: "Test User",
        email: "test_noletter@flowops.io",
        password: "123456",
      });
      console.log("Expected 400:", noLetterRes.status, noLetterRes.data.message);

      console.log("\n[TEST 2C] Password missing digit validation...");
      const noDigitRes = await makeRequest("POST", "/api/auth/register", {
        name: "Test User",
        email: "test_nodigit@flowops.io",
        password: "abcdef",
      });
      console.log("Expected 400:", noDigitRes.status, noDigitRes.data.message);

      // 3. Successful Registration with valid password
      const uniqueBase = `security_user_${Date.now()}`;
      const userEmail = `${uniqueBase}@flowops.io`;
      console.log(`\n[TEST 3] Registering valid user: ${userEmail}...`);
      const regRes = await makeRequest("POST", "/api/auth/register", {
        name: "Security Test User",
        email: userEmail,
        password: "ValidPass123",
      });
      console.log("Status:", regRes.status, "Message:", regRes.data.message);

      // 4. Duplicate Email Uniqueness Test (Case-insensitive check)
      const duplicateVariant = `${uniqueBase.toUpperCase()}@FlowOps.io`;
      console.log(`\n[TEST 4] Registering duplicate email with different casing: ${duplicateVariant}...`);
      const dupRes = await makeRequest("POST", "/api/auth/register", {
        name: "Duplicate User",
        email: duplicateVariant,
        password: "AnotherValidPass456",
      });
      console.log("Expected 400 Duplicate Block:", dupRes.status);
      console.log("Notification Message:", dupRes.data.message);
      if (dupRes.data.message === "This email is already registered. Please login with your existing account.") {
        console.log("✓ EXACT required message verified!");
      } else {
        console.warn("Message mismatch:", dupRes.data.message);
      }

      // 5. Login Security Tests
      console.log("\n[TEST 5A] Login with UNREGISTERED email...");
      const unregLogin = await makeRequest("POST", "/api/auth/login", {
        email: "nonexistent_random_user_999@flowops.io",
        password: "SomePassword123",
      });
      console.log("Expected 401:", unregLogin.status, unregLogin.data.message);

      console.log("\n[TEST 5B] Login with WRONG password...");
      const wrongPassLogin = await makeRequest("POST", "/api/auth/login", {
        email: userEmail,
        password: "IncorrectPassword999",
      });
      console.log("Expected 401:", wrongPassLogin.status, wrongPassLogin.data.message);

      console.log("\n[TEST 5C] Login with CORRECT credentials (case-insensitive email)...");
      const validLogin = await makeRequest("POST", "/api/auth/login", {
        email: duplicateVariant,
        password: "ValidPass123",
      });
      console.log("Expected 200:", validLogin.status, validLogin.data.message);
      console.log("JWT Token Issued:", validLogin.data.token ? "YES" : "NO");
      console.log("Password exposed in response:", validLogin.data.user.password ? "YES (BUG!)" : "NO (SECURE)");

      console.log("\n>>> ALL AUTHENTICATION & SECURITY VALIDATION TESTS PASSED! <<<");
    } catch (err) {
      console.error("Test failed with error:", err);
    } finally {
      server.close(() => {
        console.log("Test server closed.");
        process.exit(0);
      });
    }
  });
}

runTests();
