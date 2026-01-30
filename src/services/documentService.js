/**
 * Document Service
 * Handles text extraction from PDF and DOCX files
 */

const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Extract text from a document file
 * @param {string} filePath - Path to the file
 * @param {string} mimeType - MIME type of the file
 * @returns {Promise<string>} - Extracted text content
 */
const extractTextFromDocument = async (filePath, mimeType) => {
    try {
        // Check if file exists
        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }

        let extractedText = '';

        // Extract based on file type
        if (mimeType === 'application/pdf') {
            extractedText = await extractFromPDF(filePath);
        } else if (
            mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
            mimeType === 'application/msword'
        ) {
            extractedText = await extractFromDOCX(filePath);
        } else {
            throw new Error(`Unsupported file type: ${mimeType}`);
        }

        return extractedText.trim();
    } catch (error) {
        console.error('Error extracting text:', error.message);
        return '';
    }
};

/**
 * Extract text from PDF file
 * @param {string} filePath - Path to PDF file
 * @returns {Promise<string>}
 */
const extractFromPDF = async (filePath) => {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text || '';
};

/**
 * Extract text from DOCX file
 * @param {string} filePath - Path to DOCX file
 * @returns {Promise<string>}
 */
const extractFromDOCX = async (filePath) => {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value || '';
};

/**
 * Clean and normalize extracted text
 * @param {string} text - Raw extracted text
 * @returns {string}
 */
const normalizeText = (text) => {
    return text
        .toLowerCase()
        .replace(/\s+/g, ' ') // Normalize whitespace
        .replace(/[^\w\s\-\.@]/g, ' ') // Remove special characters except common ones
        .trim();
};

module.exports = {
    extractTextFromDocument,
    extractFromPDF,
    extractFromDOCX,
    normalizeText
};
