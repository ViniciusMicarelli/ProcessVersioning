resource "aws_db_instance" "postgres" {
  allocated_storage      = 20
  db_name                = "process_versioning"
  engine                 = "postgres"
  engine_version         = "15"
  instance_class         = "db.t3.micro"
  username               = "admin"
  password               = var.db_password
  parameter_group_name   = "default.postgres15"
  skip_final_snapshot    = true
  publicly_accessible    = false

  tags = {
    Name = "${var.project_name}-db"
  }
}

variable "db_password" {
  description = "Database administrator password"
  type        = "string"
  sensitive   = true
}
