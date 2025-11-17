const fs = require('fs');
const path = require('path');

const fixFile = (filePath) => {
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  let fixed = false;

  // Fix shadow props
  const shadowRegex = /(shadowColor|shadowOffset|shadowOpacity|shadowRadius)=/g;
  if (shadowRegex.test(content)) {
    console.log(`🔧 Fixing shadow props in: ${filePath}`);
    
    // Extract shadow props and convert to style
    content = content.replace(
      /(shadowColor)=["']([^"']*)["']\s*(shadowOffset)=\{([^}]*)\}\s*(shadowOpacity)=\{([^}]*)\}\s*(shadowRadius)=\{([^}]*)\}/g,
      'style={{ shadowColor: "$2", shadowOffset: $4, shadowOpacity: $6, shadowRadius: $8, elevation: 5 }}'
    );
    
    // Fix individual shadow props
    content = content.replace(/shadowColor=["']([^"']*)["']/g, 'style={{ shadowColor: "$1" }}');
    content = content.replace(/shadowOffset=\{([^}]*)\}/g, 'style={{ shadowOffset: $1 }}');
    content = content.replace(/shadowOpacity=\{([^}]*)\}/g, 'style={{ shadowOpacity: $1 }}');
    content = content.replace(/shadowRadius=\{([^}]*)\}/g, 'style={{ shadowRadius: $1 }}');
    
    fixed = true;
  }

  // Fix pointerEvents
  if (content.includes('pointerEvents=')) {
    console.log(`🔧 Fixing pointerEvents in: ${filePath}`);
    content = content.replace(/pointerEvents=["']([^"']*)["']/g, 'style={{ pointerEvents: "$1" }}');
    fixed = true;
  }

  if (fixed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Fixed: ${filePath}`);
  }
};

const scanDirectory = (dir) => {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory() && !filePath.includes('node_modules')) {
      scanDirectory(filePath);
    } else if (file.endsWith('.tsx') || file.endsWith('.jsx')) {
      fixFile(filePath);
    }
  });
};

// Execute
console.log('🚀 Scanning for deprecated props...');
scanDirectory('app');
scanDirectory('src');
console.log('🎉 All deprecated props fixed!');