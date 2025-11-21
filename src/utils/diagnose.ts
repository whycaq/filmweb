/**
 * 诊断工具：检查环境变量和 Supabase 连接状态
 * 用于排查加载问题
 */

export interface DiagnosisResult {
  envVars: {
    url: boolean
    key: boolean
    allPresent: boolean
  }
  supabaseConnection: {
    connected: boolean
    error?: string
  }
  databaseAccess: {
    accessible: boolean
    error?: string
  }
  overall: {
    healthy: boolean
    issues: string[]
    suggestions: string[]
  }
}

/**
 * 执行完整诊断
 */
export async function diagnose(): Promise<DiagnosisResult> {
  const result: DiagnosisResult = {
    envVars: {
      url: false,
      key: false,
      allPresent: false
    },
    supabaseConnection: {
      connected: false
    },
    databaseAccess: {
      accessible: false
    },
    overall: {
      healthy: false,
      issues: [],
      suggestions: []
    }
  }

  // 1. 检查环境变量
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  result.envVars.url = !!supabaseUrl
  result.envVars.key = !!supabaseAnonKey
  result.envVars.allPresent = result.envVars.url && result.envVars.key

  if (!result.envVars.allPresent) {
    result.overall.issues.push('环境变量缺失')
    if (!result.envVars.url) {
      result.overall.suggestions.push('请在 .env 文件中添加 VITE_SUPABASE_URL')
    }
    if (!result.envVars.key) {
      result.overall.suggestions.push('请在 .env 文件中添加 VITE_SUPABASE_ANON_KEY')
    }
    result.overall.suggestions.push('修改 .env 文件后，必须重启开发服务器（npm run dev）')
    return result
  }

  // 2. 检查 Supabase 连接
  try {
    const { createClient } = await import('@supabase/supabase-js')
    const testClient = createClient(supabaseUrl, supabaseAnonKey)
    
    // 尝试获取当前会话（轻量级操作）
    const { error } = await testClient.auth.getSession()
    
    if (error) {
      result.supabaseConnection.error = error.message
      result.overall.issues.push('Supabase 连接失败')
      if (error.message.includes('Invalid API key') || error.message.includes('JWT')) {
        result.overall.suggestions.push('API Key 无效，请检查 .env 文件中的 VITE_SUPABASE_ANON_KEY 是否正确')
      } else if (error.message.includes('Network') || error.message.includes('fetch')) {
        result.overall.suggestions.push('网络连接失败，请检查网络或 Supabase 服务状态')
      }
    } else {
      result.supabaseConnection.connected = true
    }
  } catch (err) {
    result.supabaseConnection.error = err instanceof Error ? err.message : '未知错误'
    result.overall.issues.push('无法创建 Supabase 客户端')
    result.overall.suggestions.push('请检查 Supabase 配置是否正确')
  }

  // 3. 检查数据库访问
  if (result.supabaseConnection.connected) {
    try {
      const { createClient } = await import('@supabase/supabase-js')
      const testClient = createClient(supabaseUrl, supabaseAnonKey)
      
      // 尝试查询 movies 表（限制1条，快速测试）
      const { error } = await testClient
        .from('movies')
        .select('id')
        .limit(1)
      
      if (error) {
        result.databaseAccess.error = error.message
        result.overall.issues.push('数据库访问失败')
        if (error.code === 'PGRST116') {
          result.overall.suggestions.push('movies 表不存在，请检查数据库表是否已创建')
        } else if (error.message?.includes('permission denied') || error.message?.includes('row-level security')) {
          result.overall.suggestions.push('RLS 策略阻止了查询，请在 Supabase Dashboard 中检查 Row Level Security 策略')
        }
      } else {
        result.databaseAccess.accessible = true
      }
    } catch (err) {
      result.databaseAccess.error = err instanceof Error ? err.message : '未知错误'
      result.overall.issues.push('数据库查询异常')
    }
  }

  // 4. 判断整体健康状态
  result.overall.healthy = 
    result.envVars.allPresent &&
    result.supabaseConnection.connected &&
    result.databaseAccess.accessible

  if (result.overall.healthy) {
    result.overall.suggestions.push('✅ 所有检查通过，系统运行正常')
  }

  return result
}

/**
 * 打印诊断结果到控制台
 */
export function printDiagnosis(result: DiagnosisResult) {
  console.group('🔍 系统诊断报告')
  
  console.group('📋 环境变量检查')
  console.log('VITE_SUPABASE_URL:', result.envVars.url ? '✅ 已配置' : '❌ 缺失')
  console.log('VITE_SUPABASE_ANON_KEY:', result.envVars.key ? '✅ 已配置' : '❌ 缺失')
  console.groupEnd()
  
  console.group('🔌 Supabase 连接检查')
  if (result.supabaseConnection.connected) {
    console.log('✅ 连接正常')
  } else {
    console.error('❌ 连接失败:', result.supabaseConnection.error)
  }
  console.groupEnd()
  
  console.group('💾 数据库访问检查')
  if (result.databaseAccess.accessible) {
    console.log('✅ 访问正常')
  } else {
    console.error('❌ 访问失败:', result.databaseAccess.error)
  }
  console.groupEnd()
  
  console.group('📊 整体状态')
  if (result.overall.healthy) {
    console.log('✅ 系统健康')
  } else {
    console.error('❌ 发现问题:', result.overall.issues.length, '个')
    console.group('💡 建议')
    result.overall.suggestions.forEach((suggestion, index) => {
      console.log(`${index + 1}. ${suggestion}`)
    })
    console.groupEnd()
  }
  console.groupEnd()
  
  console.groupEnd()
}

