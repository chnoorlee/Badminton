const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// region debug-point 1
console.log('[DEBUG] Script started');
console.log('[DEBUG] __dirname:', __dirname);
// endregion

// 解析 MYSQL_ADDRESS 环境变量
// 格式: host:port (例如: 124.174.20.133:3306 或 123:234:233:43:3000)
const parseMySQLAddress = () => {
  const address = process.env.MYSQL_ADDRESS;
  if (!address) {
    throw new Error('数据库资源初始化失败：MYSQL_ADDRESS 环境变量未设置');
  }
  // 以最后一个":"为分隔符
  const lastColonIndex = address.lastIndexOf(':');
  if (lastColonIndex === -1) {
    throw new Error('数据库资源初始化失败：MYSQL_ADDRESS 格式错误，应为 host:port');
  }
  const host = address.substring(0, lastColonIndex);
  const portStr = address.substring(lastColonIndex + 1);
  const port = parseInt(portStr, 10);
  if (isNaN(port)) {
    throw new Error('数据库资源初始化失败：MYSQL_ADDRESS 端口格式错误');
  }
  return {
    host,
    port,
  };
};

const { host, port } = parseMySQLAddress();

const dbName = 'myapp';

const baseConfig = {
  host,
  port,
  user: process.env.MYSQL_USERNAME,
  password: process.env.MYSQL_PASSWORD,
};

// 检查数据库环境变量
if (!baseConfig.user) {
  throw new Error('数据库资源初始化失败：MYSQL_USERNAME 环境变量未设置');
}
if (!baseConfig.password) {
  throw new Error('数据库资源初始化失败：MYSQL_PASSWORD 环境变量未设置');
}

// region debug-point 2
console.log('[DEBUG] Database config:', {
  host: baseConfig.host,
  port: baseConfig.port,
  user: baseConfig.user,
  database: dbName,
  password: baseConfig.password ? '***' : '(empty)'
});
// endregion

const sqlDir = path.join(__dirname, '..', 'sql');

// region debug-point 3
console.log('[DEBUG] SQL directory:', sqlDir);
console.log('[DEBUG] SQL directory exists:', fs.existsSync(sqlDir));
// endregion

async function getSqlFiles() {
  try {
    const files = await fs.promises.readdir(sqlDir);
    return files
      .filter(file => file.endsWith('.sql'))
      .sort((a, b) => a.localeCompare(b));
  } catch (error) {
    console.error(`Error reading SQL directory: ${error.message}`);
    return [];
  }
}

async function readSqlFile(filename) {
  const filePath = path.join(sqlDir, filename);
  try {
    const content = await fs.promises.readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    console.error(`Error reading SQL file ${filename}: ${error.message}`);
    return null;
  }
}

async function executeSqlFile(connection, filename, sqlContent) {
  try {
    // 先移除所有注释行（以 -- 开头的行）
    const cleanedContent = sqlContent
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n');
    
    // 分割多个 SQL 语句（按分号分隔）
    const statements = cleanedContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);
    
    for (const statement of statements) {
      if (statement) {
        await connection.execute(statement);
      }
    }
    
    console.log(`  ✓ Executed: ${filename}, ${statements.length} statements`);
    return true;
  } catch (error) {
    console.error(`  ✗ Failed to execute ${filename}: ${error.message}`);
    return false;
  }
}

async function initDatabase() {
  let connection;
  
  try {
    console.log('Starting database initialization...\n');
    
    // 获取所有 SQL 文件
    const sqlFiles = await getSqlFiles();
    
    if (sqlFiles.length === 0) {
      console.log('No SQL files found in server/sql directory.');
      return;
    }
    
    console.log(`Found ${sqlFiles.length} SQL file(s):`);
    sqlFiles.forEach(file => console.log(`  - ${file}`));
    console.log('');
    
    // 第一步：处理创建数据库的 SQL（不指定数据库连接）
    const createDbFiles = sqlFiles.filter(f => f.includes('create_database') || f.includes('database'));
    const otherFiles = sqlFiles.filter(f => !createDbFiles.includes(f));
    
    if (createDbFiles.length > 0) {
      console.log('Step 1: Creating database...');
      connection = await mysql.createConnection(baseConfig);
      
      for (const filename of createDbFiles) {
        let sqlContent = await readSqlFile(filename);
        if (sqlContent) {
          // 替换数据库名称占位符
          sqlContent = sqlContent.replace(/`myapp`/g, `\`${dbName}\``);
          await executeSqlFile(connection, filename, sqlContent);
        }
      }
      
      await connection.end();
      console.log('');
    }
    
    // 第二步：执行其他 SQL 文件（指定数据库连接）
    if (otherFiles.length > 0) {
      console.log('Step 2: Executing remaining SQL files...');
      const dbConfig = { ...baseConfig, database: dbName };
      connection = await mysql.createConnection(dbConfig);
      
      for (const filename of otherFiles) {
        const sqlContent = await readSqlFile(filename);
        if (sqlContent) {
          await executeSqlFile(connection, filename, sqlContent);
        }
      }
      
      console.log('');
    }
    
    console.log('Database initialization completed successfully!');
  } catch (error) {
    console.error('\nDatabase initialization failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
