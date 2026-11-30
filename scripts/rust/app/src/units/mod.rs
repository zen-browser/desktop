//! Written by `rust-anything app lift`: every command is answered in Rust.

use std::process::ExitCode;

use clap::ArgMatches;

mod update_service_dumps;

pub fn dispatch(command: &str, matches: &ArgMatches) -> Option<ExitCode> {
    match command {
        "update_service_dumps" => Some(update_service_dumps::run(command, matches)),
        _ => None,
    }
}
