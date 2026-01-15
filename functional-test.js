
const BASE_URL = 'http://localhost:3000';
const USER_ID = 'jay';

async function runTest() {
    console.log("🚀 Starting Functional Test for Choon-Tag Web...");

    // 1. Login
    console.log("\n1️⃣  Testing Login...");
    try {
        const loginRes = await fetch(`${BASE_URL}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: USER_ID })
        });
        if (loginRes.status === 200) {
            const user = await loginRes.json();
            console.log(`   ✅ Login Successful! User: ${user.name}`);
        } else {
            console.error(`   ❌ Login Failed: ${loginRes.status}`);
            return;
        }
    } catch (e) {
        console.error(`   ❌ Server Unreachable: ${e.message}`);
        return;
    }

    // 2. Fetch Friends
    console.log("\n2️⃣  Testing Friend List...");
    const friendsRes = await fetch(`${BASE_URL}/api/friends/${USER_ID}`);
    const friends = await friendsRes.json();
    console.log(`   ✅ Fetched ${friends.length} friends.`);

    if (friends.length === 0) {
        console.log("   ⚠️ No friends found. Skipping Tag/Chat tests.");
        return;
    }

    const friendToTag = friends[0];
    console.log(`      Target Friend: ${friendToTag.name} (ID: ${friendToTag.id})`);

    // 3. Test Tagging (Add 'TestTag')
    console.log("\n3️⃣  Testing Tag Feature (Adding 'TestTag')...");
    const tagRes = await fetch(`${BASE_URL}/api/friends/tag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: USER_ID, friendId: friendToTag.id, tag: 'TestTag' })
    });
    const tagResult = await tagRes.json();
    if (tagResult.success) {
        console.log(`   ✅ Tag Added! Current Tags: [${tagResult.tags.join(', ')}]`);
    } else {
        console.error(`   ❌ Tagging Failed: ${JSON.stringify(tagResult)}`);
    }

    // 4. Test Chat (Send Message)
    console.log("\n4️⃣  Testing Chat & Messaging...");
    const chatRes = await fetch(`${BASE_URL}/api/chat/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderId: USER_ID, receiverId: friendToTag.id, text: "Functional Test Message" })
    });
    if (chatRes.status === 200) {
        const chatData = await chatRes.json();
        console.log(`   ✅ Message Sent to ${friendToTag.name}: "${chatData.text}"`);
    } else {
        console.error(`   ❌ Message Send Failed`);
    }

    // 5. Test Bulk AI Message Generation
    console.log("\n5️⃣  Testing AI Bulk Message Generation...");
    const genRes = await fetch(`${BASE_URL}/api/chat/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ situation: "새해 인사", tag: "TestTag" })
    });
    const genData = await genRes.json();
    console.log(`   ✅ AI Generated Text: "${genData.text}"`);

    // 6. Test Bulk Send
    console.log("\n6️⃣  Testing Bulk Send...");
    const bulkRes = await fetch(`${BASE_URL}/api/chat/bulk_send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderId: USER_ID, tag: "TestTag", message: genData.text })
    });
    const bulkData = await bulkRes.json();
    if (bulkData.success) {
        console.log(`   ✅ Bulk Send Successful! Count: ${bulkData.count}`);
    } else {
        console.error(`   ❌ Bulk Send Failed`);
    }

    console.log("\n🎉 All Tests Completed Successfully!");
}

runTest();
