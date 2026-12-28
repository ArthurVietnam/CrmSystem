using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CrmPridnestrovye.Migrations
{
    /// <inheritdoc />
    public partial class AddServiceNameSnapshot : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ServiceNameSnapshot",
                table: "OrderServices",
                type: "character varying(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ServiceNameSnapshot",
                table: "AppointmentService",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.Sql("""
                UPDATE "OrderServices" os
                SET "ServiceNameSnapshot" = s."ServiceName"
                FROM "Services" s
                WHERE os."ServiceId" = s."Id" AND os."ServiceNameSnapshot" = '';
                """);

            migrationBuilder.Sql("""
                UPDATE "AppointmentService" aps
                SET "ServiceNameSnapshot" = s."ServiceName"
                FROM "Services" s
                WHERE aps."ServiceId" = s."Id" AND aps."ServiceNameSnapshot" = '';
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ServiceNameSnapshot",
                table: "OrderServices");

            migrationBuilder.DropColumn(
                name: "ServiceNameSnapshot",
                table: "AppointmentService");
        }
    }
}
