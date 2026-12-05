package SAE501._PC.entity;

import jakarta.persistence.*;

@Entity 
public class Image {
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String path;
    
    public Image() {}
    
    public Image(String path) {
        this.path = path;
    }
    
    public Long getId() { return id;}
    public String getPath() { return path;}
    
    public void setPath(String path) { this.path = path;}
}
