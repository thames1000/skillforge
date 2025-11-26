import fs from 'fs';

// Convert the object to a JSON string
const userJsonString: string = JSON.stringify(userData, null, 2); // The 'null, 2' arguments format the JSON with 2-space indentation

// Define the path for the output file
const outputFilePath: string = '.skillforge/profile.json';

// Write the JSON string to the file
fs.writeFile(outputFilePath, userJsonString, (err) => {
  if (err) {
    console.error('Error writing file:', err);
  } else {
    console.log(`Successfully wrote data to ${outputFilePath}`);
  }
});