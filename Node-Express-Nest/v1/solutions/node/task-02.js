const fs = require('fs');
const { Transform } = require('stream');
const { pipeline } = require('stream/promises');
const path = require('path');

class CSVParser extends Transform {

    constructor(options = {}) {
        super({ objectMode: true, ...options });
        // TODO: Initialize properties
        this.headers = null;
        this.lineNumber = 0;
        this.buffer = '';
    }

    #processSingleLine(line) {

        const trailingCarriageRemovedLine = line.replace(/\r$/, '');
        const trimmedLine = trailingCarriageRemovedLine.trim();

        if (!trimmedLine) {
            return;
        }

        const valuesArray = trimmedLine.split(',').map((val) => val.trim());

        if (!this.headers) {
            if (valuesArray.length === 0 || valuesArray.some((header) => !header)) {
                throw new Error('Malformed CSV: invalid header row');
            }
            this.headers = valuesArray;
        } else {
            if (valuesArray.length !== this.headers.length) {
                throw new Error(
                    `Malformed CSV at line ${this.lineNumber + 1}: expected ${this.headers.length} columns, got ${valuesArray.length}`,
                );
            }
            const record = {};
            this.headers.forEach((header, index) => {
                record[header] = valuesArray[index];
            });
            this.push(record);
        }

        this.lineNumber++;
    }

    _transform(chunk, encoding, callback) {
        // TODO: Implement CSV parsing
        // 1. Convert chunk to string and add to buffer
        // 2. Split buffer by newlines
        // 3. Keep last incomplete line in buffer
        // 4. Process complete lines:
        //    - First line: extract headers
        //    - Other lines: create objects with headers as keys
        // 5. Push objects to next stream
        try {
            this.buffer += chunk.toString('utf-8');
            const lines = this.buffer.split('\n');
            this.buffer = lines.pop();

            for (const line of lines) {
                this.#processSingleLine(line);
            }
            callback();
        } catch (error) {
            callback(error);
        }
    }

    _flush(callback) {
        // TODO: Process any remaining data in buffer
        try {
            if (this.buffer.trim()) {
                this.#processSingleLine(this.buffer);
            }
            callback();
        } catch (error) {
            callback(error);
        }
    }
}

/**
 * Data Transformer Stream
 * Applies transformations to each record
 */
class DataTransformer extends Transform {
    constructor(options = {}) {
        super({ objectMode: true, ...options });
    }

    _transform(record, encoding, callback) {
        // TODO: Apply transformations to record
        // 1. Capitalize name using capitalizeName()
        // 2. Normalize email using normalizeEmail()
        // 3. Format phone using formatPhone()
        // 4. Standardize date using standardizeDate()
        // 5. Capitalize city name
        // 6. Push transformed record
        try {
            const transformedRecord = { ...record };

            transformedRecord.name = capitalizeName(transformedRecord.name ?? '');
            transformedRecord.email = normalizeEmail(transformedRecord.email ?? '');
            transformedRecord.phone = formatPhone(transformedRecord.phone ?? '');
            transformedRecord.birthdate = standardizeDate(transformedRecord.birthdate ?? '');
            transformedRecord.city = capitalizeName(transformedRecord.city ?? '');

            this.push(transformedRecord);
            callback();
        } catch (error) {
            callback(error);
        }
    }
}

/**
 * CSV Writer Transform Stream
 * Converts objects back to CSV format
 */
class CSVWriter extends Transform {
    constructor(options = {}) {
        super({ objectMode: true, ...options });
        // TODO: Initialize properties
        this.headerWritten = false;
        this.headers = [];
    }

    #HandleSpecialCharacters(value) {
        let result = String(value ?? '');

        if (result.includes(',') || result.includes('"') || result.includes('\n')) {
            result = `"${result.replace(/"/g, '""')}"`;
        }
        return result;
    }

    _transform(record, encoding, callback) {
        // TODO: Convert object to CSV format
        // 1. Write headers on first record
        // 2. Convert record values to CSV line
        // 3. Handle special characters and quotes
        // 4. Push CSV line as string
        try {

            if (!this.headerWritten) {
                this.headers = Object.keys(record);
                this.push(this.headers.join(',') + '\n');
                this.headerWritten = true;
            }

            const row = this.headers.map((header) => {
                return this.#HandleSpecialCharacters(record[header]);
            }).join(',');

            this.push(row + '\n');
            callback();
        } catch (error) {
            callback(error);
        }
    }
}

/**
 * Helper Functions
 */

/**
 * Capitalize names properly
 * @param {string} name - Name to capitalize
 * @returns {string} Capitalized name
 */
function capitalizeName(name) {
    // TODO: Implement name capitalization
    // 1. Handle empty/null names
    // 2. Split by spaces and hyphens
    // 3. Capitalize each part
    // 4. Join back together
    // Examples:
    // "john doe" → "John Doe"
    // "mary-jane smith" → "Mary-Jane Smith"
    if (!name || typeof name !== 'string') {
        return name || '';
    }

    const spacesAndHyphensRegex = /([\s-])/;
    const splitNameArray = name.toLowerCase().split(spacesAndHyphensRegex);
    const normalizedNameArray = splitNameArray.map((part) => {
        if (part === ' ' || part === '-' || part === '') {
            return part;
        }
        return part.charAt(0).toUpperCase() + part.slice(1);
    });
    return normalizedNameArray.join('');
}

/**
 * Normalize email addresses
 * @param {string} email - Email to normalize
 * @returns {string} Normalized email or original if invalid
 */
function normalizeEmail(email) {
    // TODO: Implement email normalization
    // 1. Convert to lowercase
    // 2. Validate basic email format (contains @ and .)
    // 3. Return normalized email or original if invalid
    if (!email || typeof email !== 'string') {
        return email;
    }

    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
        return email;
    }

    return trimmedEmail.toLowerCase();
}

/**
 * Format phone numbers
 * @param {string} phone - Phone number to format
 * @returns {string} Formatted phone or 'INVALID'
 */
function formatPhone(phone) {
    // TODO: Implement phone formatting
    // 1. Extract only digits
    // 2. Check if exactly 10 digits
    // 3. Format as (XXX) XXX-XXXX
    // 4. Return "INVALID" if not valid
    if (!phone || typeof phone !== 'string') {
        return 'INVALID';
    }

    const trimmedPhone = phone.trim();
    const nonDigitRegex = /\D/g;
    const digits = trimmedPhone.replace(nonDigitRegex, '');

    if (digits.length !== 10) {
        return 'INVALID';
    }

    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/**
 * Standardize date formats
 * @param {string} date - Date to standardize
 * @returns {string} Date in YYYY-MM-DD format
 */
function standardizeDate(date) {
    // TODO: Implement date standardization
    // 1. Handle different input formats:
    //    - MM/DD/YYYY
    //    - YYYY-MM-DD
    //    - YYYY/MM/DD
    // 2. Convert to YYYY-MM-DD format
    // 3. Validate date is real
    // 4. Return original if invalid
    if (!date || typeof date !== 'string') {
        return date;
    }

    const trimmedDate = date.trim();

    const MMDDYYYY_Regex = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
    const YYYYMMDD_Regex = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/;

    const MMDDYYYY_Match = MMDDYYYY_Regex.exec(trimmedDate);
    const YYYYMMDD_Match = YYYYMMDD_Regex.exec(trimmedDate);
    const matchedRegexExecution = MMDDYYYY_Match || YYYYMMDD_Match;

    let year, month, day;
    
    if (!matchedRegexExecution) {
        return date;
    }

    switch (matchedRegexExecution) {
        case MMDDYYYY_Match:
            month = parseInt(MMDDYYYY_Match[1], 10);
            day = parseInt(MMDDYYYY_Match[2], 10);
            year = parseInt(MMDDYYYY_Match[3], 10);
            break;
        case YYYYMMDD_Match:
            year = parseInt(YYYYMMDD_Match[1], 10);
            month = parseInt(YYYYMMDD_Match[2], 10);
            day = parseInt(YYYYMMDD_Match[3], 10);
            break;
    }

    const toValidateRealDate = new Date(Date.UTC(year, month - 1, day));
    const isInvalidDate = (
        toValidateRealDate.getUTCFullYear() !== year ||
        toValidateRealDate.getUTCMonth() !== month - 1 ||
        toValidateRealDate.getUTCDate() !== day
    );

    if (isInvalidDate) {
        return date;
    }

    const paddedMonth = String(month).padStart(2, '0');
    const paddedDay = String(day).padStart(2, '0');

    return `${year}-${paddedMonth}-${paddedDay}`;
}

/**
 * Main function to process CSV file
 * @param {string} inputPath - Path to input CSV file
 * @param {string} outputPath - Path to output CSV file
 * @returns {Promise} Promise that resolves when processing is complete
 */
async function processCSVFile(inputPath, outputPath) {
    // TODO: Implement the main processing pipeline
    // 1. Create read stream from input file
    // 2. Create transform streams (CSVParser, DataTransformer, CSVWriter)
    // 3. Create write stream to output file
    // 4. Use pipeline() to connect all streams
    // 5. Handle errors appropriately
    // 6. Return promise that resolves when complete
    const resolvedInput = path.resolve(__dirname, inputPath);
    const resolvedOutput = path.resolve(__dirname, outputPath);

    try {
        await fs.promises.access(resolvedInput, fs.constants.R_OK);
        const outputDir = path.dirname(resolvedOutput);
        await fs.promises.mkdir(outputDir, { recursive: true });

        const readStream = fs.createReadStream(resolvedInput, {encoding: 'utf-8'});
        const parser = new CSVParser();
        const transformer = new DataTransformer();
        const writer = new CSVWriter();
        const writeStream = fs.createWriteStream(resolvedOutput, {encoding: 'utf-8'});

        await pipeline(readStream, parser, transformer, writer, writeStream);
    } catch (error) {
        await fs.promises.unlink(resolvedOutput).catch(() => {});

        let details = error.message;
        if (error.code === 'ENOENT') {
            details = `Input file not found (${resolvedInput})`;
        } else if (error.code === 'EACCES' || error.code === 'EPERM') {
            details = `Permission denied (${error.path || resolvedOutput})`;
        }

        throw new Error(`Failed to process CSV file: ${details}`);
    }
}

/**
 * Create sample input data for testing
 */
function createSampleData() {
    // TODO: Create data directory and sample CSV file
    // 1. Create 'data' directory if it doesn't exist
    // 2. Write sample CSV data as specified in task description
    const dataDir = path.join(__dirname, 'data');

    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }

    const sampleCSV = [
        'name,email,phone,birthdate,city',
        'john doe,JOHN.DOE@EXAMPLE.COM,1234567890,12/25/1990,new york',
        'jane smith,Jane.Smith@Gmail.Com,555-123-4567,1985-03-15,los angeles',
        'bob johnson,BOB@TEST.COM,invalid-phone,03/22/1992,chicago',
        'alice brown,alice.brown@company.org,9876543210,1988/07/04,houston',
    ].join('\n');

    fs.writeFileSync(path.join(dataDir, 'users.csv'), sampleCSV, 'utf-8');
}

// Export classes and functions
module.exports = {
    CSVParser,
    DataTransformer,
    CSVWriter,
    processCSVFile,
    capitalizeName,
    normalizeEmail,
    formatPhone,
    standardizeDate,
    createSampleData,
};

// Example usage (for testing):
const isReadyToTest = false;

if (isReadyToTest) {
    // Create sample data
    createSampleData();

    // Process the file
    processCSVFile('data/users.csv', 'data/users_transformed.csv')
        .then(() => {
            console.log('✅ File transformation completed successfully!');

            // Read and display results
            const output = fs.readFileSync(
                // 'data/users_transformed.csv',
                // TO RUN FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!
                path.resolve(__dirname, 'data/users_transformed.csv'),
                'utf-8',
            );
            console.log('\n📄 Transformed CSV output:');
            console.log(output);
        })
        .catch((error) => {
            console.error('❌ Error processing file:', error.message);
        });
}

// Tested on NodeJS 26.13.1
// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/node/task-02.js

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/node/task-02-test.js