import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';

// Setup pdfjs worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.mjs`;

const parseText = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target.result);
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};

const parsePdf = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map(item => item.str).join(' ');
  }
  return text;
};

const parsePptx = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);
  let text = '';

  const slidePromises = [];
  zip.folder('ppt/slides').forEach((relativePath, zipEntry) => {
    if (relativePath.startsWith('slide') && relativePath.endsWith('.xml')) {
      slidePromises.push(
        zipEntry.async('string').then((xmlString) => {
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
          const textNodes = xmlDoc.getElementsByTagName('a:t');
          let slideText = '';
          for (let i = 0; i < textNodes.length; i++) {
            slideText += textNodes[i].textContent + '\n';
          }
          return slideText;
        })
      );
    }
  });

  const slideTexts = await Promise.all(slidePromises);
  text = slideTexts.join('\n');
  return text;
};

const parseContent = async (file) => {
  let rawText = '';
  if (file.type === 'text/plain') {
    rawText = await parseText(file);
  } else if (file.type === 'application/pdf') {
    rawText = await parsePdf(file);
  } else if (file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
    rawText = await parsePptx(file);
  } else {
    throw new Error('Unsupported file type');
  }

  return rawText;
};

export { parseContent };
