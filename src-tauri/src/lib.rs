use tauri::Manager;

pub mod commands;

/**
 * IM-Plus Tauri 应用入口
 *
 * 初始化 Tauri 应用，注册命令和插件
 */
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .setup(|app| {
            // 初始化配置存储
            let _store = tauri_plugin_store::StoreBuilder::new(app.handle(), "config.json")
                .build();

            #[cfg(debug_assertions)]
            {
                if let Some(window) = app.get_webview_window("main") {
                    window.open_devtools();
                }
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::agent::scan_local_agents,
            commands::agent::get_system_info,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}