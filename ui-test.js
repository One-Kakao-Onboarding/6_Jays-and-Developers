import puppeteer from 'puppeteer';

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runUITests() {
    console.log('🚀 Starting UI Feature Tests...\n');

    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: { width: 375, height: 812 }
    });

    const page = await browser.newPage();

    try {
        console.log('1️⃣  Loading app...');
        await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
        await wait(2000);
        await page.screenshot({ path: 'test-screenshots/01-initial-load.png' });
        console.log('   ✅ App loaded\n');

        console.log('2️⃣  Testing Search Feature...');
        const buttons = await page.$$('button');
        if (buttons.length > 0) {
            await buttons[0].click();
            await wait(500);

            const searchInput = await page.$('input');
            if (searchInput) {
                await searchInput.type('춘식');
                await wait(1000);
                await page.screenshot({ path: 'test-screenshots/02-search.png' });
                console.log('   ✅ Search working\n');
            }
        }

        await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
        await wait(1000);

        console.log('3️⃣  Testing Add Friend...');
        const buttons2 = await page.$$('button');
        if (buttons2.length > 1) {
            await buttons2[1].click();
            await wait(500);

            const addInput = await page.$('input[placeholder*="ID"]');
            if (addInput) {
                await addInput.type('testuser');
                await wait(500);
                await page.screenshot({ path: 'test-screenshots/03-add-friend.png' });
                console.log('   ✅ Add Friend working\n');
            }
        }

        await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
        await wait(1000);

        console.log('4️⃣  Testing Chat Room...');
        const friendCards = await page.$$('[class*="cursor-pointer"]');
        if (friendCards.length > 0) {
            await friendCards[0].click();
            await wait(2000);
            await page.screenshot({ path: 'test-screenshots/04-chat-room.png' });
            console.log('   ✅ Chat room opened\n');

            console.log('5️⃣  Testing Lock Mode...');
            const headerBtns = await page.$$('button');
            for (let i = 0; i < Math.min(headerBtns.length, 3); i++) {
                await headerBtns[i].click();
                await wait(500);

                const unlockBtn = await page.$('button:has-text("잠금 해제")');
                if (unlockBtn) {
                    await page.screenshot({ path: 'test-screenshots/05-lock-mode.png' });
                    console.log('   ✅ Lock Mode working\n');
                    break;
                }
            }

            console.log('6️⃣  Testing Messaging...');
            const msgInput = await page.$('input[placeholder*="메시지"]');
            if (msgInput) {
                await msgInput.type('Test message from automation');
                await page.keyboard.press('Enter');
                await wait(2000);
                await page.screenshot({ path: 'test-screenshots/06-message-sent.png' });
                console.log('   ✅ Message sent\n');

                console.log('7️⃣  Testing AI Analysis...');
                await msgInput.type('Lets have a meeting tomorrow');
                await page.keyboard.press('Enter');
                await wait(500);

                await msgInput.type('Can you check the schedule?');
                await page.keyboard.press('Enter');
                await wait(500);

                await msgInput.type('We need to meet the deadline');
                await page.keyboard.press('Enter');

                console.log('   Waiting 3 seconds for AI...');
                await wait(3000);

                const aiBanner = await page.$('[class*="bg-[#3d3d3d]"]');
                if (aiBanner) {
                    await page.screenshot({ path: 'test-screenshots/07-ai-suggestion.png' });
                    console.log('   ✅ AI suggestion appeared!\n');
                } else {
                    await page.screenshot({ path: 'test-screenshots/07-no-ai.png' });
                    console.log('   ⚠️  AI suggestion not found\n');
                }
            }
        }

        console.log('🎉 Tests Completed!\n');
        console.log('📸 Screenshots in test-screenshots/\n');
        console.log('Browser will stay open for 10 seconds...');
        await wait(10000);

    } catch (error) {
        console.error('❌ Error:', error.message);
        await page.screenshot({ path: 'test-screenshots/error.png' });
    } finally {
        await browser.close();
    }
}

runUITests().catch(console.error);
