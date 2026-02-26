const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://yuqwcyyzoosuclarjatp.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl1cXdjeXl6b29zdWNsYXJqYXRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc4NTMyNTAsImV4cCI6MjA4MzQyOTI1MH0.BQY2Oh2Mlcha0sYfaBHjE9WNtkUTbrdWOXZW-k5kzyQ'

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkTables() {
  console.log('=== Supabase テーブル構造確認 ===\n')
  
  // まずcheck_logsのitem_idの参照先を確認
  console.log('\n--- check_logs.item_id の外部キー確認 ---')
  const { data: fkTest, error: fkError } = await supabase
    .from('check_logs')
    .select('item_id, user_check_items!inner(id, master_item_id, category)')
    .limit(1)
  
  if (!fkError && fkTest && fkTest.length > 0) {
    console.log('✅ item_id → user_check_items.id への参照が存在')
    console.log('サンプル:', JSON.stringify(fkTest[0], null, 2))
  } else {
    console.log('❌ user_check_itemsへの参照なし、エラー:', fkError?.message)
    
    // mst_check_itemsへの参照を試す
    const { data: fkTest2, error: fkError2 } = await supabase
      .from('check_logs')
      .select('item_id, mst_check_items!inner(id, label, category)')
      .limit(1)
    
    if (!fkError2 && fkTest2 && fkTest2.length > 0) {
      console.log('✅ item_id → mst_check_items.id への参照が存在')
      console.log('サンプル:', JSON.stringify(fkTest2[0], null, 2))
    } else {
      console.log('❌ mst_check_itemsへの参照もなし、エラー:', fkError2?.message)
    }
  }
  
  // 各テーブルの構造を確認
  const tableNames = [
    'daily_logs',
    'mst_check_items', 
    'user_check_items',
    'check_logs'
  ]

  for (const tableName of tableNames) {
    console.log(`\n--- ${tableName} ---`)
    
    // 実際にテーブルからデータを取得して構造を確認
    const { data, error, count } = await supabase
      .from(tableName)
      .select('*', { count: 'exact' })
      .limit(1)
    
    if (error) {
      console.error(`❌ エラー: ${error.message}`)
      console.error(`   詳細: ${JSON.stringify(error, null, 2)}`)
    } else {
      console.log(`✅ テーブルが存在します (レコード数: ${count || 0})`)
      
      if (data && data.length > 0) {
        const sample = data[0]
        console.log('\nカラム一覧:')
        Object.entries(sample).forEach(([key, value]) => {
          const type = value === null ? 'null' : typeof value
          const valueStr = value === null ? 'NULL' : 
                          typeof value === 'object' ? JSON.stringify(value) : 
                          String(value)
          console.log(`  • ${key.padEnd(25)} [${type}] = ${valueStr.substring(0, 50)}`)
        })
      } else {
        console.log('データがありません（テーブルは空です）')
      }
    }
  }

  console.log('\n\n=== 完了 ===')
  process.exit(0)
}

checkTables()
