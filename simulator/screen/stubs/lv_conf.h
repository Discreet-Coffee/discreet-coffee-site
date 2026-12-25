// The touchscreen's own graphics settings (Screen_Discreet, lvgl_settings/lv_conf.h), with its memory from the web page
// and a message in the browser's console, not a restart, if the library ever gives up.
#pragma once
#include_next <lv_conf.h>
#undef LV_MEM_POOL_INCLUDE
#undef LV_MEM_POOL_ALLOC
#undef LV_MEM_CUSTOM
#define LV_MEM_CUSTOM 1
#define LV_MEM_CUSTOM_INCLUDE <stdlib.h>
#define LV_MEM_CUSTOM_ALLOC   malloc
#define LV_MEM_CUSTOM_FREE    free
#define LV_MEM_CUSTOM_REALLOC realloc
#undef LV_ASSERT_HANDLER_INCLUDE
#define LV_ASSERT_HANDLER_INCLUDE <stdint.h>
#ifdef __cplusplus
extern "C"
#else
extern
#endif
void screenGaveUp(const char* file, int line);
#undef LV_ASSERT_HANDLER
#define LV_ASSERT_HANDLER screenGaveUp(__FILE__, __LINE__);
