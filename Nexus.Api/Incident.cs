namespace Nexus.Api
{
    public class Incident
    {
        public int Id { get; set; }

        public string Title { get; set; } = "";

        public string Description { get; set; } = "";

        public string Severity { get; set; } = "";

        public string Status { get; set; } = "";

        public string Service { get; set; } = "";

        public DateTime CreatedAt { get; set; }
    }
}