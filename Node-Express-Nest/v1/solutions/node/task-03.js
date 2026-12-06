const fs = require('fs');
const fsPromises = require('fs').promises;
const util = require('util');
const EventEmitter = require('events');
const net = require('net');
const path = require('path');
const { dh } = require('../../../../dye-hard/dye-hard.obf.js');

/**
 * Event Loop Analysis and Async Debugging
 * Learn Node.js event loop phases and fix broken async code
 */

/**
 * Analyze execution order of event loop phases
 * @returns {object} Analysis of execution order
 */
function analyzeEventLoop() {
    // TODO: Implement event loop analysis
    // 1. Create examples showing each event loop phase
    // 2. Demonstrate microtask vs macrotask priority
    // 3. Show execution order with detailed logging
    // 4. Return analysis object with explanations

    const analysis = {
        phases: [
            'Timers Phase',
            'Pending Callbacks Phase',
            'Idle, Prepare Phase',
            'Poll Phase',
            'Check Phase',
            'Close Callbacks Phase',
        ],
        executionOrder: [
            '0. Synchronous code outside I/O callbacks',
            '1. process.nextTick() - MICROTASK',
            '2. Promise.then().catch().finally; queueMicrotask() - MICROTASK',
            '3. Timers Phase before event loop start: setTimeout(()=>{}, 0)- MACROTASK',
            '4. Pending Callbacks Phase: I/O callbacks deferred to the next event loop iteration - MACROTASK',
            '5. Idle, Prepare Phase: internal - MACROTASK',
            '6. Poll Phase: I/O callbacks - MACROTASK',
            '7. Check Phase: setImmediate() - MACROTASK',
            '8. Close Callbacks Phase: after "close" event emitted - MACROTASK',
            '9. Timers Phase: setTimeout(); setInterval() - MACROTASK',
        ],
        explanations: [
            'Synchronous code executes first',
            'After synchronous code event loop starts',
            'Microtasks, if presented, execute before each macrotask',
            'Starting with libuv 1.45.0, timers are run after the poll phase. To preserve backwards compatibility, libuv 1.45.0 still runs timers once before entering the event loop',
        ],
    };

    // console.log('Event loop analysis not implemented yet');
    return analysis;
}

/**
 * Predict execution order for code snippets
 * @param {string} snippet - Code snippet identifier
 * @returns {array} Predicted execution order
 */
function predictExecutionOrder(snippet) {
    // TODO: Implement execution order prediction
    // 1. Analyze the provided code snippets
    // 2. Apply event loop phase rules
    // 3. Consider microtask priority
    // 4. Return predicted order with explanations

    const predictions = {
        snippet1: [
            // Basic event loop snippet predictions
            'Start => Sync',
            'End => Sync',
            'Next Tick 1 => Microtask nexttick',
            'Next Tick 2 => Microtask nexttick',
            'Promise 1 => Microtask promise',
            'Promise 2 => Microtask promise',
            'Timer 1 => Macrotask timer',
            'Timer 2 => Macrotask timer',
            'Immediate 1 => Macrotask immediate',
            'Immediate 2 => Macrotask immediate',
        ],
        snippet2: [
            // File system operations snippet predictions
            '=== Start === => Sync',
            '=== End === => Sync',
            'NextTick => Microtask nexttick',
            'Nested NextTick => Microtask nexttick',
            'Timer => Macrotask timer before event loop start',
            'NextTick in Timer => Microtask nexttick',
            'fs.readFile => Macrotask poll',
            'NextTick in readFile => Microtask nexttick',
            'Immediate => Macrotask check',
            'NextTick in Immediate => Microtask nexttick',
            'Immediate in readFile => Macrotask check',
            'Timer in readFile => Macrotask timer',
        ],
    };

    return predictions[snippet] || [];
}

/**
 * Fix race condition in file processing
 * @returns {Promise} Promise that resolves when files are processed
 */
async function fixRaceCondition() {
    // TODO: Fix the race condition in file processing
    // Issues to fix:
    // 1. Race condition in file processing
    // 2. Incorrect error handling
    // 3. Missing await keywords
    // 4. Array index might be wrong due to closure

    const files = ['file1.txt', 'file2.txt', 'file3.txt'];

    try {
        // Implementation goes here
        // console.log('Race condition fix not implemented yet');
        const results = await Promise.all(files.map(async (fileName) => {
            try {
                const fileContent = await fsPromises.readFile(fileName, {encoding: 'utf8'});
                return fileContent.toUpperCase();
            } catch(error) {
                if (error.code === 'ENOENT') {
                    console.error(`Error reading ${fileName}:`, error.message);
                    const newFileContent = `Content of ${fileName}`;
                    await fsPromises.writeFile(fileName, newFileContent);
                    console.log(`Created ${fileName}`);
                    return newFileContent.toUpperCase();
                } else {
                    throw error;
                }
            }
        }));

        console.log('All files processed:', results);
        return results;

    } catch (error) {
        throw new Error(`Failed to process files: ${error.message}`);
    }
}

/**
 * Convert callback hell to async/await
 * @param {number} userId - User ID to process
 * @returns {Promise} Promise that resolves with processed user data
 */
async function fixCallbackHell(userId) {
    // TODO: Convert callback hell to async/await
    // Issues to fix:
    // 1. Callback hell structure
    // 2. No error handling for JSON.parse
    // 3. Repetitive error handling code
    // 4. No file existence checking
    // 5. Blocking operations
    
    const files = [`user-${userId}.json`, `preferences-${userId}.json`, `activity-${userId}.json`];

    const logResult = (err, result) => {
        if (err) {
            console.error('Error:', err);
        } else {
            console.log('Success:', result);
        }
    }

    try {
        // Step 1: Read user file
        // Step 2: Read user preferences
        // Step 3: Read user activity
        // Step 4: Combine data and write result
        // console.log('Callback hell fix not implemented yet');
        const [user, preferences, activity] = await Promise.all(files.map(async (fileName) => {
            const readData = await fsPromises.readFile(fileName, {encoding: 'utf8'});
            const parsedData = JSON.parse(readData);
            return parsedData;
        }));

        const combinedData = {
          user,
          preferences,
          activity,
          processedAt: new Date(),
        };

        try {
            await fsPromises.writeFile(`processed-${userId}.json`, JSON.stringify(combinedData, null, 4));
            logResult(null, combinedData);
            return combinedData;
        } catch (error) {
            logResult(error);
            throw error;
        }
    } catch (error) {
        logResult(error);
        throw error;
    }
}

/**
 * Fix mixed promises and callbacks
 * @returns {Promise} Promise that resolves when processing is complete
 */
async function fixMixedAsync() {
    // TODO: Fix mixed promises and callbacks
    // Issues to fix:
    // 1. Mixing promises and callbacks inconsistently
    // 2. Nested async operations without proper chaining
    // 3. Error handling inconsistencies
    // 4. No proper async/await usage

    try {
        // Implementation goes here
        // console.log('Mixed async fix not implemented yet');

        console.log("Starting data processing...");
        let data;
        try {
            data = await fsPromises.readFile("input.txt", "utf8");
            console.log("File read successfully");
        } catch (err) {
            if (err.code === "ENOENT") {
                data = "Hello World!";
                await fsPromises.writeFile("input.txt", data, "utf8");
                console.log("Created input file, please run again");
            } else {
                throw err;
            }
        }

        const processedData = data.toUpperCase();
        await fsPromises.writeFile("output.txt", processedData, "utf8");
        console.log("File written successfully");
        const verifyData = await fsPromises.readFile("output.txt", "utf8");
        console.log("Verification successful");
        console.log("Data length:", verifyData.length);

        return verifyData;

    } catch (error) {
        console.error(`Failed to process data: ${error.message}`);
    }
}

/**
 * Demonstrate all event loop phases
 * @returns {Promise} Promise that resolves when demonstration is complete
 */
async function demonstrateEventLoop() {
    // TODO: Create comprehensive event loop demonstration
    // 1. Show timers phase (setTimeout, setInterval)
    // 2. Show pending callbacks phase
    // 3. Show poll phase (I/O operations)
    // 4. Show check phase (setImmediate)
    // 5. Show close callbacks phase
    // 6. Demonstrate microtask priority (nextTick, Promises)

    // console.log('Event loop demonstration not implemented yet');
    const phases = analyzeEventLoop().phases;
    const executionOrder = analyzeEventLoop().executionOrder;

    return new Promise((resolve, reject) => {
        // 0. Synchronous code outside I/O callbacks
        logWithPhase(executionOrder[0]);
        setImmediate(() => {
            process.nextTick(() => {
                // 1. process.nextTick() - MICROTASK
                logWithPhase(executionOrder[1]);
            });
            queueMicrotask(() => {
                // 2. Promise.then().catch().finally; queueMicrotask() - MICROTASK
                logWithPhase(executionOrder[2]);
            });
            setTimeout(() => {
                // 3. Timers Phase before event loop start: setTimeout(()=>{}, 0)- MACROTASK
                logWithPhase(executionOrder[3], phases[0]);
                const tempServer = net.createServer();
                tempServer.listen(0, '127.0.0.1', () => {
                    const { port } = tempServer.address();
                    tempServer.close(() => {
                        const errorClient = net.connect({
                            port,
                            host: '127.0.0.1',
                        });
                        errorClient.on('error', () => {
                            // 4. Pending Callbacks Phase: I/O callbacks deferred to the next event loop iteration - MACROTASK
                            logWithPhase(executionOrder[4], phases[1]);
                            // 5. Idle, Prepare Phase: internal - MACROTASK (IMITATION)
                            logWithPhase(executionOrder[5] + ' (IMITATION)', phases[2]);
                            const server = net.createServer((conn) => {
                                fs.readFile(__filename, () => {
                                    // 6. Poll Phase: I/O callbacks - MACROTASK
                                    logWithPhase(executionOrder[6], phases[3]);
                                    setImmediate(() => {
                                        // 7. Check Phase: setImmediate() - MACROTASK
                                        logWithPhase(executionOrder[7], phases[4]);
                                        conn.destroy();
                                        server.close();
                                    });
                                });
                            });
                            server.listen(0, '127.0.0.1', () => {
                                const { port: activePort } = server.address();
                                const activeClient = net.connect({
                                    port: activePort,
                                    host: '127.0.0.1',
                                });
                                activeClient.on('close', () => {
                                    // 8. Close Callbacks Phase: after 'close' event emitted - MACROTASK
                                    logWithPhase(executionOrder[8], phases[5]);
                                    setTimeout(() => {
                                        // 9. Timers Phase: setTimeout(); setInterval() - MACROTASK
                                        logWithPhase(executionOrder[9], phases[0]);
                                        resolve();
                                    }, 0);
                                });
                            });
                        });
                    });
                });
            }, 0);
        });
    });

}

/**
 * Create test files for debugging exercises
 */
async function createTestFiles() {
    // TODO: Create test files for the exercises
    // 1. Create sample user data files
    // 2. Create input files for processing
    // 3. Handle file creation errors gracefully

    const testData = {
        'user-123.json': {
            id: 123,
            name: 'John Doe',
            email: 'john@example.com',
        },
        'preferences-123.json': {
            theme: 'dark',
            language: 'en',
            notifications: true,
        },
        'activity-123.json': {
            lastLogin: '2025-01-01',
            sessionsCount: 42,
            totalTime: 3600,
        },
        'input.txt': 'Hello World! This is test data for processing.',
        'file1.txt': 'Content of file 1',
        'file2.txt': 'Content of file 2',
        'file3.txt': 'Content of file 3',
    };

    try {
        // Implementation goes here
        // console.log('Test files creation not implemented yet');
        const entries = Object.entries(testData);

        await Promise.all(
            entries.map(([fileName, content]) => {
                const fileContent = (typeof content === 'string' ? content : JSON.stringify(content, null, 4));
                return fsPromises.writeFile(fileName, fileContent, 'utf8');
            })
        );

    } catch (error) {
        console.error('Failed to create test files:', error.message);
    }
}

/**
 * Helper function to log with timestamps
 * @param {string} message - Message to log
 * @param {string} phase - Event loop phase
 */
function logWithPhase(message, phase = 'unknown') {
    // TODO: Implement detailed logging
    // 1. Add timestamp
    // 2. Add event loop phase information
    // 3. Add color coding for different phases
    // 4. Format output for better readability

    const phases = analyzeEventLoop().phases;
    let phaseStyle;

    switch (phase) {
        case phases[0]:
            phaseStyle = [dh.BRIGHT_COLORS.red_bright];
            break;
        case phases[1]:
            phaseStyle = [dh.BRIGHT_COLORS.yellow_bright];
            break;
        case phases[2]:
            phaseStyle = [dh.BRIGHT_COLORS.green_bright];
            break;
        case phases[3]:
            phaseStyle = [dh.BRIGHT_COLORS.cyan_bright];
            break;
        case phases[4]:
            phaseStyle = [dh.BRIGHT_COLORS.blue_bright];
            break;
        case phases[5]:
            phaseStyle = [dh.BRIGHT_COLORS.magenta_bright];
            break;
        default:
            phaseStyle = [dh.COLORS.black, dh.BACKGROUNDS.white_bgc];
            break;
    }

    const templateMessage = dh.colorizeBulk([
        ['[' + new Date().toISOString() + ']', dh.BRIGHT_BACKGROUNDS.green_bright_bgc],
        [': '],
        [message, dh.BRIGHT_COLORS.yellow_bright, dh.BACKGROUNDS.black_bgc, dh.STYLES.underline],
        [' - '],
        ['[' + phase + ']', ...phaseStyle]
    ]).join('');

    console.log(templateMessage);
}

// Export functions and data
module.exports = {
    analyzeEventLoop,
    predictExecutionOrder,
    fixRaceCondition,
    fixCallbackHell,
    fixMixedAsync,
    demonstrateEventLoop,
    createTestFiles,
    logWithPhase,
};

// Example usage (for testing):
const isReadyToTest = false;

if (isReadyToTest) {
    async function runExamples() {
        console.log('🔄 Starting Event Loop Analysis Examples...\n');

        // Create test files
        await createTestFiles();

        // Demonstrate event loop
        console.log('=== Event Loop Demonstration ===');
        await demonstrateEventLoop();

        // Analyze execution order
        console.log('\n=== Execution Order Analysis ===');
        const analysis = analyzeEventLoop();
        console.log('Analysis:', analysis);

        // Fix broken code
        console.log('\n=== Fixing Broken Code ===');
        try {
            await fixRaceCondition();
            console.log('✅ Race condition fixed');

            await fixCallbackHell(123);
            console.log('✅ Callback hell converted');

            await fixMixedAsync();
            console.log('✅ Mixed async resolved');
        } catch (error) {
            console.error('❌ Error fixing code:', error.message);
        }
    }

    runExamples();
}

// Tested on NodeJS 26.13.1
// Run app (FROM ROOT OF 'Pre-Internship ToDo Course' REPOSITORY!):
// node Node-Express-Nest/v1/solutions/node/task-03.js

// Run tests (FROM ROOT OF 'Pre-Internship ToDo Course' REPOSITORY!):
// node Node-Express-Nest/v1/solutions/node/task-03-test.js