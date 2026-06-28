use axum::{extract::Multipart, routing::{get, post}, Router, http::StatusCode, Json};
use serde::{Deserialize, Serialize};
use std::net::SocketAddr;

#[derive(Serialize)]
struct ExifEntry { key: String, value: String }

#[derive(Serialize)]
struct AnalyzeResponse { filename: String, entries: Vec<ExifEntry> }

async fn health() -> &'static str { "OK" }
async fn root() -> &'static str { "Jimpl API - Photo Metadata Reader" }

async fn analyze(mut multipart: Multipart) -> Result<Json<AnalyzeResponse>, StatusCode> {
    let mut filename = "unknown".to_string();
    let mut file_data = Vec::new();
    
    while let Some(field) = multipart.next_field().await.map_err(|_| StatusCode::BAD_REQUEST)? {
        let name = field.name().unwrap_or("").to_string();
        if name == "file" {
            filename = field.file_name().unwrap_or("unknown").to_string();
            file_data = field.bytes().await.map_err(|_| StatusCode::BAD_REQUEST)?.to_vec();
        }
    }
    
    let mut entries = Vec::new();
    let cursor = std::io::Cursor::new(&file_data);
    if let Ok(reader) = exif::Reader::new().read_from_container(&mut cursor) {
        for f in reader.fields() {
            entries.push(ExifEntry {
                key: f.tag.to_string(),
                value: f.display_value().to_string(),
            });
        }
    }
    
    Ok(Json(AnalyzeResponse { filename, entries }))
}

#[tokio::main]
async fn main() {
    tracing_subscriber::init();
    let app = Router::new()
        .route("/", get(root))
        .route("/health", get(health))
        .route("/analyze", post(analyze));
    let addr = SocketAddr::from(([0, 0, 0, 0], 3001));
    println!("Jimpl running on {}", addr);
    axum::Server::bind(&addr).serve(app.into_make_service()).await.unwrap();
}
