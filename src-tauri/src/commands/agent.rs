use serde::{Deserialize, Serialize};
use std::process::Command;

/**
 * Agent 平台信息
 */
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct LocalAgentInfo {
    pub id: String,
    pub name: String,
    pub platform: String,
    pub is_installed: bool,
    pub executable_path: Option<String>,
    pub version: Option<String>,
}

/**
 * 系统信息
 */
#[derive(Debug, Serialize, Deserialize)]
pub struct SystemInfo {
    pub os: String,
    pub arch: String,
    pub hostname: String,
}

/**
 * 扫描本地已安装的智能体
 *
 * 检查系统 PATH 中是否存在 claude、openclaw 等可执行文件
 */
#[tauri::command]
pub fn scan_local_agents() -> Vec<LocalAgentInfo> {
    let agents = vec![
        ("claude-code", "Claude Code", "claude-code", "claude"),
        ("open-claw", "OpenClaw", "openclaw", "openclaw"),
        ("hermes", "Hermes", "hermes", "hermes"),
    ];

    let mut results = Vec::new();

    for (id, name, platform, executable) in agents {
        let (is_installed, path, version) = check_executable(executable);

        results.push(LocalAgentInfo {
            id: id.to_string(),
            name: name.to_string(),
            platform: platform.to_string(),
            is_installed,
            executable_path: path,
            version,
        });
    }

    results
}

/**
 * 获取系统信息
 */
#[tauri::command]
pub fn get_system_info() -> SystemInfo {
    SystemInfo {
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
        hostname: std::env::var("COMPUTERNAME")
            .or_else(|_| std::env::var("HOSTNAME"))
            .unwrap_or_else(|_| "unknown".to_string()),
    }
}

/**
 * 检查可执行文件是否可用
 *
 * 在 Windows 上使用 `where` 命令，在 Unix 上使用 `which` 命令
 */
fn check_executable(name: &str) -> (bool, Option<String>, Option<String>) {
    let (cmd, args) = if cfg!(target_os = "windows") {
        ("where", vec![name])
    } else {
        ("which", vec![name])
    };

    let which = Command::new(cmd).args(&args).output();

    match which {
        Ok(output) => {
            if output.status.success() {
                let path = String::from_utf8_lossy(&output.stdout)
                    .trim()
                    .to_string();

                // 尝试获取版本信息
                let version = get_version(name, &path);
                (true, Some(path), version)
            } else {
                (false, None, None)
            }
        }
        Err(_) => (false, None, None),
    }
}

/**
 * 尝试获取 Agent 版本信息
 */
fn get_version(name: &str, path: &str) -> Option<String> {
    let version_flags = match name {
        "claude" => Some(&["--version" as &str]),
        "openclaw" => Some(&["--version" as &str]),
        "hermes" => Some(&["version" as &str]),
        _ => None,
    };

    if let Some(flags) = version_flags {
        if let Ok(output) = Command::new(path).args(flags).output() {
            if output.status.success() {
                let ver = String::from_utf8_lossy(&output.stdout).trim().to_string();
                if !ver.is_empty() {
                    return Some(ver);
                }
            }
        }
    }

    None
}