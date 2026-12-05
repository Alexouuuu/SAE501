package SAE501._PC.entity;

import jakarta.persistence.*;

@Entity 
public class Image {
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idIMG;
    @Column(nullable = false)
    private String path;
    
    public Image() {}
    
    public Image(String path) {
        this.path = path;
    }
    
    public Long getIdIMG() { return this.idIMG;}
    public String getPath() { return path;}
    
    public void setPath(String path) { this.path = path;}
}
