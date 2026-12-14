<script setup lang="ts">
import { computed } from "vue"
import type { OptionsSlotProps } from "@jsonforms-studio/core"

const props = defineProps<OptionsSlotProps>()

const optionKeys = computed(() => {
  const schema = props.propsSchema
  if (!schema || typeof schema !== "object") return [] as string[]
  const properties = (schema as { properties?: Record<string, unknown> })
    .properties
  return properties ? Object.keys(properties) : []
})

const currentOptions = computed(() => {
  const node = props.uiSchema
  if (!node || typeof node !== "object" || !("options" in node)) return null
  return (node as { options?: Record<string, unknown> }).options ?? null
})
</script>

<template>
  <div class="jfs-custom-slot" data-testid="custom-options-slot">
    <h2>自定义 <code>options</code> 子槽</h2>
    <p class="jfs-muted">
      接收 <code>defineOptionsRender</code> 注入的
      <code>propsSchema</code>。只把可序列化字段写入
      <code>uiSchema.options</code> — 不支持函数 props。
    </p>
    <p v-if="!uiSchema" class="jfs-muted">请在画布选中一个 Control。</p>
    <template v-else>
      <h3>propsSchema 键</h3>
      <p v-if="!propsSchema" class="jfs-muted">
        匹配条目上没有 <code>propsSchema</code>。
      </p>
      <ul v-else>
        <li v-for="key in optionKeys" :key="key"><code>{{ key }}</code></li>
      </ul>
      <h3>当前 <code>uiSchema.options</code></h3>
      <pre>{{ JSON.stringify(currentOptions, null, 2) }}</pre>
      <h3>解析后的 jsonSchema</h3>
      <pre>{{ JSON.stringify(jsonSchema, null, 2) }}</pre>
    </template>
  </div>
</template>
