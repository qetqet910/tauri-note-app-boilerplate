use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    AppHandle, Emitter, Manager,
};
use std::fs;
use uuid::Uuid;

use image::ImageFormat;
use std::io::Cursor;
use base64::{Engine as _, engine::general_purpose};

#[tauri::command]
fn get_system_info(app: AppHandle) -> String {
    let package_info = app.package_info();
    format!("v{} (Tauri v2.2.0)", package_info.version)
}

#[tauri::command]
fn quit_app(app: AppHandle) {
    app.exit(0);
}

#[tauri::command]
fn hide_window(window: tauri::Window) {
    let _ = window.hide();
}

#[tauri::command]
async fn optimize_and_save_image(app: AppHandle, image_data_base64: String) -> Result<String, String> {
    let local_data_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    let images_dir = local_data_dir.join("images");
    if !images_dir.exists() {
        fs::create_dir_all(&images_dir).map_err(|e| e.to_string())?;
    }
    tauri::async_runtime::spawn_blocking(move || -> Result<String, String> {
        let image_data = general_purpose::STANDARD.decode(&image_data_base64).map_err(|e| e.to_string())?;
        let img = image::load_from_memory(&image_data).map_err(|e| e.to_string())?;
        let processed_img = img.resize(1920, 1920, image::imageops::FilterType::Triangle);
        let mut buffer = Cursor::new(Vec::new());
        processed_img.write_to(&mut buffer, ImageFormat::WebP).map_err(|e| e.to_string())?;
        let file_name = format!("{}.webp", Uuid::new_v4());
        let file_path = images_dir.join(&file_name);
        fs::write(&file_path, buffer.get_ref()).map_err(|e| e.to_string())?;
        Ok(file_path.to_string_lossy().to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

fn show_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let is_minimized = window.is_minimized().unwrap_or(false);
        if is_minimized {
            let _ = window.unminimize();
        }
        let _ = window.show();
        let _ = window.set_focus();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .setup(|app| {
        let quit_i = MenuItem::with_id(app, "quit", "종료", true, None::<&str>)?;
        let open_i = MenuItem::with_id(app, "open", "열기", true, None::<&str>)?;
        let menu = Menu::with_items(app, &[&open_i, &quit_i])?;

        let _tray = TrayIconBuilder::new()
            .icon(app.default_window_icon().unwrap().clone())
            .menu(&menu)
            .show_menu_on_left_click(false)
            .tooltip("tauri-note-app-boilerplate")
            .on_menu_event(|app, event| {
                match event.id.as_ref() {
                    "quit" => app.exit(0),
                    "open" => show_window(app),
                    _ => {}
                }
            })
            .build(app)?;

        Ok(())
    })
    .on_window_event(|window, event| {
        if let tauri::WindowEvent::CloseRequested { api, .. } = event {
            window.emit("request-close", ()).unwrap();
            api.prevent_close();
        }
    })
    .plugin(tauri_plugin_shell::init())
    .plugin(tauri_plugin_fs::init())
    .plugin(tauri_plugin_dialog::init())
    .invoke_handler(tauri::generate_handler![
        optimize_and_save_image,
        get_system_info,
        quit_app,
        hide_window
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
