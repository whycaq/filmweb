/**
 * 环境变量检查工具
 * 用于在应用启动时检查环境变量是否正确加载
 */

export interface EnvCheckResult {
  url: {
    exists: boolean
    value: string | undefined
    isValid: boolean
  }
  key: {
    exists: boolean
    value: string | undefined
    isValid: boolean
  }
  allValid: boolean
  issues: string[]
  suggestions: string[]
}

/**
 * 检查环境变量配置
 */
export function checkEnvVars(): EnvCheckResult {
  const result: EnvCheckResult = {
    url: {
      exists: false,
      value: undefined,
      isValid: false
    },
    key: {
      exists: false,
      value: undefined,
      isValid: false
    },
    allValid: false,
    issues: [],
    suggestions: []
  }

  // 检查 VITE_SUPABASE_URL
  const url = import.meta.env.VITE_SUPABASE_URL
  result.url.exists = !!url
  result.url.value = url

  if (url) {
    // 验证 URL 格式
    try {
      const urlObj = new URL(url)
      result.url.isValid = urlObj.protocol === 'https:' && urlObj.hostname.includes('supabase.co')
    } catch {
      result.url.isValid = false
    }
  }

  // 检查 VITE_SUPABASE_ANON_KEY
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  result.key.exists = !!key
  result.key.value = key

  if (key) {
    // 验证 Key 格式（JWT token 通常很长）
    result.key.isValid = key.length > 50 && (key.startsWith('eyJ') || key.startsWith('sb_'))
  }

  // 收集问题
  if (!result.url.exists) {
    result.issues.push('VITE_SUPABASE_URL 未设置')
    result.suggestions.push('在 .env 文件中添加: VITE_SUPABASE_URL=https://your-project.supabase.co')
  } else if (!result.url.isValid) {
    result.issues.push('VITE_SUPABASE_URL 格式不正确')
    result.suggestions.push('确保 URL 格式为: https://xxxxx.supabase.co')
    result.suggestions.push('检查 .env 文件中 URL 值是否有多余的引号或空格')
  }

  if (!result.key.exists) {
    result.issues.push('VITE_SUPABASE_ANON_KEY 未设置')
    result.suggestions.push('在 .env 文件中添加: VITE_SUPABASE_ANON_KEY=your_anon_key')
  } else if (!result.key.isValid) {
    result.issues.push('VITE_SUPABASE_ANON_KEY 格式可能不正确')
    result.suggestions.push('确保 Key 值正确（通常以 eyJ 或 sb_ 开头，长度超过50字符）')
    result.suggestions.push('检查 .env 文件中 Key 值是否有多余的引号或空格')
  }

  // 如果环境变量存在但可能未加载
  if (result.url.exists && result.key.exists && (!result.url.isValid || !result.key.isValid)) {
    result.suggestions.push('⚠️ 重要：修改 .env 文件后，必须重启开发服务器！')
    result.suggestions.push('   1. 停止当前服务器（Ctrl+C）')
    result.suggestions.push('   2. 重新运行: npm run dev')
  }

  result.allValid = result.url.exists && result.key.exists && result.url.isValid && result.key.isValid

  return result
}

/**
 * 打印环境变量检查结果到控制台
 */
export function printEnvCheck(result: EnvCheckResult) {
  console.group('🔍 环境变量检查')
  
  console.group('VITE_SUPABASE_URL')
  if (result.url.exists) {
    console.log('✅ 已设置')
    if (result.url.isValid) {
      console.log('✅ 格式正确:', result.url.value?.substring(0, 30) + '...')
    } else {
      console.error('❌ 格式不正确')
      console.log('当前值:', result.url.value)
    }
  } else {
    console.error('❌ 未设置')
  }
  console.groupEnd()

  console.group('VITE_SUPABASE_ANON_KEY')
  if (result.key.exists) {
    console.log('✅ 已设置')
    if (result.key.isValid) {
      console.log('✅ 格式正确:', result.key.value?.substring(0, 20) + '...')
    } else {
      console.error('❌ 格式可能不正确')
      console.log('当前值长度:', result.key.value?.length)
      console.log('当前值前缀:', result.key.value?.substring(0, 10))
    }
  } else {
    console.error('❌ 未设置')
  }
  console.groupEnd()

  if (result.allValid) {
    console.log('✅ 所有环境变量配置正确')
  } else {
    console.error('❌ 发现问题:', result.issues.length, '个')
    console.group('💡 解决建议')
    result.suggestions.forEach((suggestion, index) => {
      console.log(`${index + 1}. ${suggestion}`)
    })
    console.groupEnd()
  }

  console.groupEnd()
}

